import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
const schema = z.object({
  businessName: z.string().min(1).max(100),
  artistName: z.string().min(1).max(100),
  tagline: z.string().max(180),
  brandDescription: z.string().max(300),
  heroTitle: z.string().max(180),
  heroSubtitle: z.string().max(300),
  heroPrimaryText: z.string().max(80),
  heroSecondaryText: z.string().max(80),
  about: z.string().max(5000),
  yearsExperience: z.coerce.number().int().min(0).max(100),
  artistPhotoUrl: z.string().max(500),
  highlights: z.array(z.string().max(80)).max(8),
  whatsapp: z.string().regex(/^\d{8,15}$/),
  phone: z.string().max(30),
  email: z.string().email(),
  whatsappMessage: z.string().max(300),
  instagram: z.string().max(150),
  tiktok: z.string().max(300),
  facebook: z.string().max(300),
  youtube: z.string().max(300),
  serviceAreas: z.string().max(500),
  workingHours: z.string().max(160),
  onlineRequestsNote: z.boolean(),
  locationUrl: z.string().max(500),
  currency: z.string().max(8),
  acceptingBookings: z.boolean(),
  closedMessage: z.string().max(300),
  minimumNoticeDays: z.coerce.number().int().min(0).max(365),
  policyNote: z.string().max(1500),
  notifyWhatsApp: z.boolean(),
  notifyOwnerEmail: z.boolean(),
  customerConfirmationEmail: z.boolean(),
  notificationEmail: z.string().email(),
  siteTitle: z.string().max(150),
  seoDescription: z.string().max(300),
  shareImage: z.string().max(500),
  googleVerification: z.string().max(200),
  logoUrl: z.string().max(500),
});
export async function PUT(req: NextRequest) {
  const auth = await getSupabaseServer();
  if (!auth)
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (
    !user ||
    user.email?.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()
  )
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Please review the settings fields.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const settings = {
    ...parsed.data,
    adminEmail: process.env.ADMIN_EMAIL || "hinabyabiha@gmail.com",
    serviceAreas: parsed.data.serviceAreas
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  };
  const { error } = await db
    .from("site_settings")
    .upsert({ id: 1, settings, updated_at: new Date().toISOString() });
  if (error) {
    console.error("settings update failed", error);
    return NextResponse.json(
      { error: "Could not save settings." },
      { status: 500 },
    );
  }
  revalidateTag("settings", "max");
  for (const path of ["/", "/packages", "/book", "/privacy", "/terms"])
    revalidatePath(path);
  return NextResponse.json({ ok: true });
}
