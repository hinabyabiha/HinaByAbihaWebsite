import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

const createImageSchema = z.object({
  design_id: z.string().uuid(),
  url: z.string().url(),
  storage_path: z.string().min(1).max(500),
  alt_text: z.string().max(300).optional(),
  sort_order: z.number().int().nonnegative().optional(),
});
const updateImageSchema = z
  .object({
    id: z.string().uuid(),
    sort_order: z.number().int().nonnegative().optional(),
    alt_text: z.string().max(300).optional(),
  })
  .refine((value) => value.sort_order !== undefined || value.alt_text !== undefined);
async function setup() {
  const auth = await getSupabaseServer();
  if (!auth) return null;
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (
    !user ||
    user.email?.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()
  )
    return null;
  return getAdminSupabase();
}
export async function GET(req: NextRequest) {
  const db = await setup();
  if (!db)
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const designId = req.nextUrl.searchParams.get("design_id");
  if (!designId)
    return NextResponse.json({ error: "Missing design id" }, { status: 400 });
  const { data, error } = await db
    .from("design_images")
    .select("*")
    .eq("design_id", designId)
    .order("sort_order");
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}
export async function POST(req: NextRequest) {
  const db = await setup();
  if (!db)
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = createImageSchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid image details" },
      { status: 400 },
    );
  const input = parsed.data;
  const { data, error } = await db
    .from("design_images")
    .insert({
      design_id: input.design_id,
      url: input.url,
      storage_path: input.storage_path,
      alt_text: input.alt_text || "",
      sort_order: input.sort_order ?? 0,
    })
    .select("*")
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateTag("designs", "max");
  revalidatePath(`/gallery`);
  return NextResponse.json({ item: data }, { status: 201 });
}
export async function PATCH(req: NextRequest) {
  const db = await setup();
  if (!db)
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = updateImageSchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid image details" }, { status: 400 });
  const input = parsed.data;
  const update: Record<string, unknown> = {};
  if (input.sort_order !== undefined) update.sort_order = input.sort_order;
  if (input.alt_text !== undefined) update.alt_text = input.alt_text;
  const { error } = await db
    .from("design_images")
    .update(update)
    .eq("id", input.id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const db = await setup();
  if (!db)
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "Missing image id" }, { status: 400 });
  const { data, error } = await db
    .from("design_images")
    .select("storage_path")
    .eq("id", id)
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  const { error: removeError } = await db
    .from("design_images")
    .delete()
    .eq("id", id);
  if (removeError)
    return NextResponse.json({ error: removeError.message }, { status: 400 });
  if (data.storage_path)
    await db.storage.from("designs").remove([data.storage_path]);
  revalidateTag("designs", "max");
  return NextResponse.json({ ok: true });
}
