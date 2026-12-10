import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase-server";
import { getAdminSupabase } from "@/lib/supabase-admin";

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

export async function GET() {
  if (!(await isOwner()))
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { error: "Storage is unavailable" },
      { status: 503 },
    );
  const storage = db.storage;

  let bytes = 0;
  let files = 0;
  async function scan(folder: string, depth: number): Promise<void> {
    if (depth > 8 || files >= 20000) return;
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await storage
        .from("designs")
        .list(folder, { limit: 500, offset });
      if (error) throw error;
      for (const item of data || []) {
        if (item.id === null) {
          await scan(folder ? `${folder}/${item.name}` : item.name, depth + 1);
        } else {
          files += 1;
          const metadata = item.metadata as { size?: number } | null;
          bytes += Number(metadata?.size || 0);
        }
      }
      if (!data || data.length < 500) break;
    }
  }

  try {
    await scan("", 0);
    return NextResponse.json({ bytes, files });
  } catch (error) {
    console.error("Could not read design storage usage", error);
    return NextResponse.json(
      { error: "Could not read storage usage" },
      { status: 503 },
    );
  }
}
