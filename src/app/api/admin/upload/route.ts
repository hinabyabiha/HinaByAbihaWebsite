import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
async function isOwner() {
  const client = await getSupabaseServer();
  if (!client) return false;
  const {
    data: { user },
  } = await client.auth.getUser();
  return Boolean(
    user &&
    user.email?.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase(),
  );
}
export async function POST(req: NextRequest) {
  if (!(await isOwner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const form = await req.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") || "uploads").replace(
    /[^a-z0-9/_-]/gi,
    "",
  );
  if (!(file instanceof File))
    return NextResponse.json(
      { error: "Choose an image to upload" },
      { status: 400 },
    );
  if (file.size > 5 * 1024 * 1024)
    return NextResponse.json(
      { error: "Images must be under 5 MB" },
      { status: 413 },
    );
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return NextResponse.json(
      { error: "Upload a JPG, PNG or WebP image" },
      { status: 415 },
    );
  const path = `${folder}/${randomUUID()}.${file.type === "image/png" ? "png" : "webp"}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const { error } = await db.storage
    .from("designs")
    .upload(path, bytes, { contentType: file.type, upsert: false });
  if (error)
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  const { data } = db.storage.from("designs").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, path });
}
