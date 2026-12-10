import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { getSettings } from "@/lib/settings";
async function owner() {
  const auth = await getSupabaseServer();
  if (!auth) return false;
  const {
    data: { user },
  } = await auth.auth.getUser();
  return Boolean(
    user &&
    user.email?.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase(),
  );
}
export async function POST(req: NextRequest) {
  if (!(await owner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const parsed = z
    .object({ channel: z.enum(["whatsapp", "email"]) })
    .safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Unknown channel" }, { status: 400 });
  const settings = await getSettings();
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
  const message = `Test notification from ${settings.businessName}. ${site}`;
  try {
    if (parsed.data.channel === "whatsapp") {
      if (!process.env.CALLMEBOT_PHONE || !process.env.CALLMEBOT_API_KEY)
        return NextResponse.json(
          {
            error:
              "Set CALLMEBOT_PHONE and CALLMEBOT_API_KEY in your environment.",
          },
          { status: 400 },
        );
      const r = await fetch(
        `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(process.env.CALLMEBOT_PHONE)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_API_KEY)}`,
      );
      if (!r.ok) throw new Error(`CallMeBot returned ${r.status}`);
    } else {
      if (!process.env.RESEND_API_KEY)
        return NextResponse.json(
          { error: "Set RESEND_API_KEY in your environment." },
          { status: 400 },
        );
      const r = await fetch("https://api.resend.com/emails", {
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
          subject: `${settings.businessName} test notification`,
          html: `<p>${message}</p>`,
          text: message,
        }),
      });
      if (!r.ok) throw new Error(`Resend returned ${r.status}`);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Notification test failed", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Notification failed" },
      { status: 502 },
    );
  }
}
