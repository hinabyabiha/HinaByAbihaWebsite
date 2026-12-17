import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";
import {
  isResource,
  pickResourceFields,
  resources,
} from "@/lib/admin-resource";
import { slugify } from "@/lib/slug";

async function uniqueSlug(
  db: NonNullable<ReturnType<typeof getAdminSupabase>>,
  table: "designs" | "categories",
  source: string,
  id?: string,
) {
  const base = slugify(source, table === "designs" ? "design" : "category");
  let candidate = base;
  for (let suffix = 2; suffix < 100; suffix += 1) {
    let query = db.from(table).select("id").eq("slug", candidate);
    if (id) query = query.neq("id", id);
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    if (!data) return candidate;
    candidate = `${base}-${suffix}`;
  }
  return `${base}-${randomUUID().slice(0, 8)}`;
}

async function authorized() {
  const supabase = await getSupabaseServer();
  if (!supabase) return false;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(
    user &&
    user.email?.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase(),
  );
}
type Context = { params: Promise<{ resource: string }> };
async function setup(ctx: Context) {
  const { resource } = await ctx.params;
  if (!isResource(resource))
    return {
      error: NextResponse.json({ error: "Unknown section" }, { status: 404 }),
    };
  if (!(await authorized()))
    return {
      error: NextResponse.json({ error: "Not authorised" }, { status: 401 }),
    };
  const db = getAdminSupabase();
  if (!db)
    return {
      error: NextResponse.json(
        { error: "Database unavailable" },
        { status: 503 },
      ),
    };
  return { resource, db, config: resources[resource] };
}
function refresh(tag: string) {
  revalidateTag(tag, "max");
  for (const p of ["/", "/gallery", "/packages"]) revalidatePath(p);
}
export async function GET(_req: NextRequest, ctx: Context) {
  const state = await setup(ctx);
  if ("error" in state) return state.error;
  const { data, error } = await state.db
    .from(state.config.table)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(500);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}
export async function POST(req: NextRequest, ctx: Context) {
  const state = await setup(ctx);
  if ("error" in state) return state.error;
  let input: unknown;
  try {
    input = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input))
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  const safe = pickResourceFields(
    state.resource,
    input as Record<string, unknown>,
  );
  if (state.resource === "designs" || state.resource === "categories") {
    const source = state.resource === "designs" ? safe.title : safe.name;
    try {
      safe.slug = await uniqueSlug(state.db, state.resource, String(source || ""));
    } catch (error) {
      console.error("slug generation failed", error);
      return NextResponse.json({ error: "Could not create a page link." }, { status: 500 });
    }
  }
  if (state.resource === "designs" && typeof safe.description === "string")
    safe.short_description = safe.description.trim().slice(0, 300);
  const parsed = state.config.schema.safeParse(safe);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Please check the required fields.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  const { data, error } = await state.db
    .from(state.config.table)
    .insert(parsed.data as never)
    .select("*")
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  refresh(state.config.tag);
  return NextResponse.json({ item: data }, { status: 201 });
}
export async function PUT(req: NextRequest, ctx: Context) {
  const state = await setup(ctx);
  if ("error" in state) return state.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "Missing record id" }, { status: 400 });
  let input: unknown;
  try {
    input = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input))
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  const safe = pickResourceFields(
    state.resource,
    input as Record<string, unknown>,
  );
  if (
    (state.resource === "designs" || state.resource === "categories") &&
    (state.resource === "designs" ? safe.title : safe.name) !== undefined
  ) {
    const source = state.resource === "designs" ? safe.title : safe.name;
    try {
      safe.slug = await uniqueSlug(state.db, state.resource, String(source), id);
    } catch (error) {
      console.error("slug generation failed", error);
      return NextResponse.json({ error: "Could not create a page link." }, { status: 500 });
    }
  }
  if (state.resource === "designs" && typeof safe.description === "string")
    safe.short_description = safe.description.trim().slice(0, 300);
  const parsed = state.config.schema.partial().safeParse(safe);
  if (!parsed.success || !Object.keys(safe).length)
    return NextResponse.json(
      { error: "Please check the fields." },
      { status: 400 },
    );
  const { data, error } = await state.db
    .from(state.config.table)
    .update(parsed.data as never)
    .eq("id", id)
    .select("*")
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  refresh(state.config.tag);
  return NextResponse.json({ item: data });
}
export async function DELETE(req: NextRequest, ctx: Context) {
  const state = await setup(ctx);
  if ("error" in state) return state.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id)
    return NextResponse.json({ error: "Missing record id" }, { status: 400 });
  let paths: string[] = [];
  if (state.resource === "designs") {
    const design = await state.db
      .from("designs")
      .select("thumbnail_storage_path")
      .eq("id", id)
      .maybeSingle();
    if (design.data?.thumbnail_storage_path)
      paths.push(design.data.thumbnail_storage_path);
    const images = await state.db
      .from("design_images")
      .select("storage_path")
      .eq("design_id", id);
    paths = paths.concat(
      (images.data || [])
        .map((x) => x.storage_path)
        .filter((x): x is string => Boolean(x)),
    );
  }
  const { error } = await state.db
    .from(state.config.table)
    .delete()
    .eq("id", id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  if (paths.length) {
    const { error: storageError } = await state.db.storage
      .from("designs")
      .remove(paths);
    if (storageError)
      console.error("design image cleanup failed", storageError);
  }
  refresh(state.config.tag);
  return NextResponse.json({ ok: true });
}
