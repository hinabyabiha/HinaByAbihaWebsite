import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
const updateSchema = z
  .object({
    status: z
      .enum([
        "new",
        "contacted",
        "quoted",
        "confirmed",
        "completed",
        "cancelled",
      ])
      .optional(),
    admin_notes: z.string().max(5000).optional(),
    quoted_price: z.coerce.number().min(0).nullable().optional(),
    is_read: z.boolean().optional(),
  })
  .strict();
async function owner() {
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
export async function GET() {
  if (!(await owner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const { data, error } = await db
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  const items = await Promise.all(
    (data || []).map(async (row) => {
      const paths = (row.reference_images || []).filter(Boolean);
      if (!paths.length) return { ...row, reference_image_urls: [] };
      const { data: links } = await db.storage
        .from("inquiry-refs")
        .createSignedUrls(paths, 3600);
      return {
        ...row,
        reference_image_urls: (links || [])
          .map((x) => x.signedUrl)
          .filter(Boolean),
      };
    }),
  );
  return NextResponse.json({ items });
}
export async function PATCH(req: NextRequest) {
  if (!(await owner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const { data, error } = await db
    .from("inquiries")
    .update(parsed.data)
    .eq("id", id)
    .select("id,status")
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return NextResponse.json({ item: data });
}
export async function DELETE(req: NextRequest) {
  if (!(await owner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 },
    );
  const { error } = await db.from("inquiries").delete().eq("id", id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
