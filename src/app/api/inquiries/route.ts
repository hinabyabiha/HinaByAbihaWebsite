import { createHash } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { inquirySchema } from "@/lib/inquiry-schema";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { getSettings } from "@/lib/settings";
import { settleNotificationJobs } from "@/lib/notification-jobs";
import { getSupabaseSecretKey } from "@/lib/supabase-env";

export const runtime = "nodejs";
const requests = new Map<string, number[]>();
function allow(ip: string) {
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter((t) => now - t < 3600000);
  if (recent.length >= 5) return false;
  recent.push(now);
  requests.set(ip, recent);
  return true;
}
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Please check the details and try again." },
      { status: 400 },
    );
  const input = parsed.data;
  if (input.website) return NextResponse.json({ ok: true });
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(ip))
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  if (process.env.TURNSTILE_SECRET_KEY) {
    if (!input.turnstileToken)
      return NextResponse.json(
        { error: "Please complete the spam check." },
        { status: 400 },
      );
    const verify = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY,
          response: input.turnstileToken,
          remoteip: ip,
        }),
      },
    );
    const result = await verify.json();
    if (!result.success)
      return NextResponse.json(
        { error: "Spam check failed. Please try again." },
        { status: 400 },
      );
  }
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      {
        error:
          "Booking requests are temporarily unavailable. Please contact Abiha on WhatsApp.",
      },
      { status: 503 },
    );
  const settings = await getSettings();
  if (!settings.acceptingBookings)
    return NextResponse.json(
      {
        error:
          "Online booking requests are currently paused. Please contact Abiha directly.",
      },
      { status: 403 },
    );
  const ipHash = createHash("sha256")
    .update(
      `${process.env.IP_HASH_SECRET || getSupabaseSecretKey() || "local-dev"}:${ip}`,
    )
    .digest("hex");
  if (input.preferred_date) {
    const date = new Date(`${input.preferred_date}T00:00:00Z`);
    const earliest = new Date();
    earliest.setUTCHours(0, 0, 0, 0);
    earliest.setUTCDate(
      earliest.getUTCDate() + Math.max(0, settings.minimumNoticeDays || 0),
    );
    if (!Number.isFinite(date.getTime()) || date < earliest)
      return NextResponse.json(
        {
          error: `Please choose a date at least ${settings.minimumNoticeDays || 0} day(s) ahead.`,
        },
        { status: 400 },
      );
    const { data: blocked } = await db
      .from("blocked_dates")
      .select("date")
      .eq("date", input.preferred_date)
      .maybeSingle();
    if (blocked)
      return NextResponse.json(
        { error: "That date is unavailable. Please choose another date." },
        { status: 400 },
      );
  }
  const row = {
    type: input.type,
    name: input.name.trim(),
    phone: input.phone,
    email: input.email || null,
    occasion: input.occasion || null,
    preferred_date: input.preferred_date || null,
    location: input.location || null,
    service_mode: input.service_mode || null,
    people_count: input.people_count || null,
    coverage: input.coverage || null,
    budget: input.budget || null,
    reference_images: input.reference_images || [],
    package_name_snapshot: input.package || null,
    design_title_snapshot: input.design || null,
    message: input.message || "",
    status: "new",
    is_read: false,
    ip_hash: ipHash,
    consent: true,
    notification_status: {
      whatsapp: "skipped",
      email_owner: "skipped",
      email_customer: "skipped",
    },
  };
  const { data: inquiry, error } = await db
    .from("inquiries")
    .insert(row)
    .select("id,created_at")
    .single();
  if (error) {
    console.error("inquiry insert failed", error);
    return NextResponse.json(
      {
        error:
          "We couldn't save your request. Please contact Abiha on WhatsApp.",
      },
      { status: 503 },
    );
  }
  const notifyEmail =
    settings.notificationEmail || process.env.NOTIFY_EMAIL || settings.email;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
  const summary = `New ${input.type} request - ${input.name} - ${input.phone} - ${input.occasion || "occasion not specified"} on ${input.preferred_date || "date not specified"} - ${input.location || "location not specified"} - ${input.package || input.design || "no reference"}. View: ${site}/admin/inquiries`;
  const calls: Promise<unknown>[] = [];
  const channels: {
    whatsapp: "skipped" | "sent" | "failed";
    email_owner: "skipped" | "sent" | "failed";
    email_customer: "skipped" | "sent" | "failed";
  } = {
    whatsapp: "skipped",
    email_owner: "skipped",
    email_customer: "skipped",
  };
  if (
    settings.notifyWhatsApp !== false &&
    process.env.CALLMEBOT_PHONE &&
    process.env.CALLMEBOT_API_KEY
  ) {
    calls.push(
      fetch(
        `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(process.env.CALLMEBOT_PHONE)}&text=${encodeURIComponent(summary)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_API_KEY)}`,
      )
        .then((r) => {
          if (!r.ok) throw new Error(`CallMeBot ${r.status}`);
          channels.whatsapp = "sent";
        })
        .catch((e) => {
          channels.whatsapp = "failed";
          console.error("CallMeBot notification failed", e);
        }),
    );
  }
  if (settings.notifyOwnerEmail !== false && process.env.RESEND_API_KEY) {
    const refs = input.reference_images || [];
    const { data: links } = refs.length
      ? await db.storage.from("inquiry-refs").createSignedUrls(refs, 3600)
      : { data: [] };
    const refHtml = (links || [])
      .map((link, i) =>
        link.signedUrl
          ? `<p><a href="${link.signedUrl}">Reference image ${i + 1}</a></p>`
          : "",
      )
      .join("");
    const html = `<h1>New ${escape(input.type)} request</h1><p><b>${escape(input.name)}</b> · <a href="tel:${encodeURIComponent(input.phone)}">${escape(input.phone)}</a> · <a href="https://wa.me/${encodeURIComponent(input.phone.replace(/\D/g, ""))}">WhatsApp</a></p><p>Email: ${escape(input.email || "Not provided")}<br>Occasion: ${escape(input.occasion || "—")}<br>Date: ${escape(input.preferred_date || "—")}<br>Location: ${escape(input.location || "—")}<br>Service: ${escape(input.service_mode || "—")}<br>People: ${input.people_count || "—"}<br>Coverage: ${escape(input.coverage || "—")}<br>Budget: ${escape(input.budget || "—")}<br>Package: ${escape(input.package || "—")}<br>Reference: ${escape(input.design || "—")}</p><p>${escape(input.message || "No additional notes")}</p>${refHtml}<a href="${site}/admin/inquiries">Open in admin</a>`;
    const plainText = `${summary}\nName: ${input.name}\nPhone: ${input.phone}\nEmail: ${input.email || "Not provided"}\nOccasion: ${input.occasion || "Not specified"}\nDate: ${input.preferred_date || "Not specified"}\nLocation: ${input.location || "Not specified"}\nService: ${input.service_mode || "Not specified"}\nPeople: ${input.people_count || "Not specified"}\nCoverage: ${input.coverage || "Not specified"}\nBudget: ${input.budget || "Not specified"}\nPackage: ${input.package || "Not specified"}\nReference: ${input.design || "Not specified"}\nNotes: ${input.message || "None"}\n${(links || []).map((link, i) => `Reference image ${i + 1}: ${link.signedUrl || "unavailable"}`).join("\n")}`;
    calls.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.FROM_EMAIL || "onboarding@resend.dev",
          to: [notifyEmail],
          subject: `New ${input.type}: ${input.name} (${input.occasion || "occasion"}, ${input.preferred_date || "date pending"})`,
          html,
          text: plainText,
        }),
      })
        .then(async (r) => {
          if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
          channels.email_owner = "sent";
        })
        .catch((e) => {
          channels.email_owner = "failed";
          console.error("Resend owner alert failed", e);
        }),
    );
  }
  const fromEmail = process.env.FROM_EMAIL;
  const customerEmailEnabled =
    settings.customerConfirmationEmail === true &&
    process.env.CUSTOMER_CONFIRMATION_EMAIL === "true" &&
    Boolean(fromEmail) &&
    !fromEmail?.includes("resend.dev");
  if (input.email && customerEmailEnabled && process.env.RESEND_API_KEY) {
    calls.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail || "onboarding@resend.dev",
          to: [input.email],
          reply_to: notifyEmail,
          subject: `We got your request, ${input.name}`,
          html: `<p>Hi ${escape(input.name)},</p><p>Thank you for reaching out to ${escape(settings.businessName)}. We received your ${escape(input.type)} request and will be in touch soon.</p><p>${escape(summary)}</p><p><a href="https://wa.me/${settings.whatsapp}">Chat with Abiha on WhatsApp</a></p>`,
        }),
      })
        .then(async (r) => {
          if (!r.ok) throw new Error(`Resend ${r.status}`);
          channels.email_customer = "sent";
        })
        .catch((e) => {
          channels.email_customer = "failed";
          console.error("Customer confirmation failed", e);
        }),
    );
  } else channels.email_customer = "skipped";
  after(async () => {
    await settleNotificationJobs(calls);
    const { error: updateError } = await db
      .from("inquiries")
      .update({ notification_status: channels })
      .eq("id", inquiry.id);
    if (updateError)
      console.error("notification status update failed", updateError);
  });
  return NextResponse.json({ ok: true, id: inquiry.id });
}
