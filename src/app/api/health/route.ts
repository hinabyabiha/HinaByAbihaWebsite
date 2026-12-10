import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase-admin";
export async function GET() {
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { ok: false, reason: "database_not_configured" },
      { status: 503 },
    );
  const { error } = await db.from("site_settings").select("id").limit(1);
  return NextResponse.json({ ok: !error }, { status: error ? 503 : 200 });
}
