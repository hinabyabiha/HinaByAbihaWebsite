import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { getSettings } from "@/lib/settings";
import { settleNotificationJobs } from "@/lib/notification-jobs";

type Channel = "whatsapp" | "email_owner";
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]!,
  );

async function isOwner() {
  const auth = await getSupabaseServer();
  if (!auth) return false;
  const {
    data: { user },
  } = await auth.auth.getUser();
  return Boolean(
    user?.email &&
    user.email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase(),
  );
}

export async function POST(req: NextRequest) {
  if (!(await isOwner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "Missing inquiry id" }, { status: 400 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const { data: inquiry, error } = await db
    .from("inquiries")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !inquiry)
    return NextResponse.json({ error: "Request not found" }, { status: 404 });

  const settings = await getSettings();
  const previous = inquiry.notification_status || {};
  const results: Record<Channel, "sent" | "failed" | "skipped"> = {
    whatsapp: previous.whatsapp === "sent" ? "sent" : "skipped",
    email_owner: previous.email_owner === "sent" ? "sent" : "skipped",
  };
  const jobs: { channel: Channel; run: () => Promise<void> }[] = [];
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
  const summary = `New ${inquiry.type} request - ${inquiry.name} - ${inquiry.phone} - ${inquiry.occasion || "occasion not specified"} on ${inquiry.preferred_date || "date not specified"} - ${inquiry.location || "location not specified"} - ${inquiry.package_name_snapshot || inquiry.design_title_snapshot || "no reference"}. View: ${site}/admin/inquiries`;

  if (
    previous.whatsapp !== "sent" &&
    settings.notifyWhatsApp !== false &&
    process.env.CALLMEBOT_PHONE &&
    process.env.CALLMEBOT_API_KEY
  ) {
    results.whatsapp = "failed";
    jobs.push({
      channel: "whatsapp",
      run: async () => {
        const response = await fetch(
          `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(process.env.CALLMEBOT_PHONE!)}&text=${encodeURIComponent(summary)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_API_KEY!)}`,
        );
        if (!response.ok)
          throw new Error(`CallMeBot returned ${response.status}`);
      },
    });
  }

  if (
    previous.email_owner !== "sent" &&
    settings.notifyOwnerEmail !== false &&
    process.env.RESEND_API_KEY
  ) {
    results.email_owner = "failed";
    jobs.push({
      channel: "email_owner",
      run: async () => {
        const refs = inquiry.reference_images || [];
        const { data: links } = refs.length
          ? await db.storage.from("inquiry-refs").createSignedUrls(refs, 3600)
          : { data: [] };
        const referenceLinks = (links || [])
          .map((link, index) =>
            link.signedUrl
              ? `<p><a href="${link.signedUrl}">Reference image ${index + 1}</a></p>`
              : "",
          )
          .join("");
        const phone = String(inquiry.phone || "");
        const detail = (label: string, value: unknown) =>
          `<p><b>${label}:</b> ${escapeHtml(String(value || "Not provided"))}</p>`;
        const html = `<h1>New ${escapeHtml(inquiry.type)} request</h1>${detail("Name", inquiry.name)}<p><b>Phone:</b> <a href="tel:${encodeURIComponent(phone)}">${escapeHtml(phone)}</a> · <a href="https://wa.me/${encodeURIComponent(phone.replace(/\D/g, ""))}">WhatsApp</a></p>${detail("Email", inquiry.email)}${detail("Occasion", inquiry.occasion)}${detail("Date", inquiry.preferred_date)}${detail("Location", inquiry.location)}${detail("Service", inquiry.service_mode)}${detail("People", inquiry.people_count)}${detail("Coverage", inquiry.coverage)}${detail("Budget", inquiry.budget)}${detail("Package", inquiry.package_name_snapshot)}${detail("Design", inquiry.design_title_snapshot)}${detail("Notes", inquiry.message)}${referenceLinks}<p><a href="${site}/admin/inquiries">Open in admin</a></p>`;
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.FROM_EMAIL || "onboarding@resend.dev",
            to: [
              settings.notificationEmail ||
                process.env.NOTIFY_EMAIL ||
                settings.email,
            ],
            subject: `New ${inquiry.type}: ${inquiry.name} (${inquiry.occasion || "occasion"}, ${inquiry.preferred_date || "date pending"})`,
            html,
            text: `${summary}\n${[inquiry.email, inquiry.location, inquiry.message].filter(Boolean).join("\n")}`,
          }),
        });
        if (!response.ok) throw new Error(`Resend returned ${response.status}`);
      },
    });
  }

  const settled = await settleNotificationJobs(
    jobs.map(async (job) => {
      try {
        await job.run();
        results[job.channel] = "sent";
      } catch (error) {
        results[job.channel] = "failed";
        console.error(`Retry ${job.channel} failed`, error);
      }
    }),
  );
  const status = { ...previous, ...results };
  const { error: updateError } = await db
    .from("inquiries")
    .update({ notification_status: status })
    .eq("id", id);
  if (updateError)
    return NextResponse.json(
      { error: "Notifications ran but their status could not be saved." },
      { status: 500 },
    );
  return NextResponse.json({
    notification_status: status,
    settled: settled.length,
  });
}
