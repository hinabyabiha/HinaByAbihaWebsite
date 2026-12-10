import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getAdminSupabase } from "@/lib/supabase-admin";
const perFile = 5 * 1024 * 1024;
const attempts = new Map<string, { n: number; reset: number }>();
function actualImageType(b: Buffer) {
  if (
    b.length >= 8 &&
    b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return "image/png";
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255)
    return "image/jpeg";
  if (
    b.length >= 12 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  )
    return "image/webp";
  return null;
}
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now(),
    record = attempts.get(ip);
  if (record && record.reset > now && record.n >= 15)
    return NextResponse.json(
      { error: "Too many image uploads. Please try again later." },
      { status: 429 },
    );
  attempts.set(ip, {
    n: record && record.reset > now ? record.n + 1 : 1,
    reset: record && record.reset > now ? record.reset : now + 3600000,
  });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Uploads are temporarily unavailable" },
      { status: 503 },
    );
  const form = await req.formData();
  const files = form
    .getAll("files")
    .filter((x): x is File => x instanceof File);
  if (!files.length || files.length > 3)
    return NextResponse.json(
      { error: "Choose up to three images" },
      { status: 400 },
    );
  const paths: string[] = [];
  for (const file of files) {
    if (file.size > perFile)
      return NextResponse.json(
        { error: "Each image must be under 5 MB" },
        { status: 413 },
      );
    const bytes = Buffer.from(await file.arrayBuffer()),
      type = actualImageType(bytes);
    if (!type)
      return NextResponse.json(
        { error: "Upload a valid JPG, PNG or WebP image" },
        { status: 415 },
      );
    const ext =
      type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp";
    const path = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from("inquiry-refs")
      .upload(path, bytes, { contentType: type, upsert: false });
    if (error)
      return NextResponse.json(
        { error: "Could not upload reference image" },
        { status: 500 },
      );
    paths.push(path);
  }
  return NextResponse.json({ paths });
}
