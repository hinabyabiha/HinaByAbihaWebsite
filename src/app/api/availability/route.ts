import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase-admin";
export async function GET() {
  const db = getAdminSupabase();
  if (!db)
    return NextResponse.json(
      { dates: [] },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  const { data, error } = await db
    .from("blocked_dates")
    .select("date")
    .gte("date", new Date().toISOString().slice(0, 10))
    .order("date");
  if (error)
    return NextResponse.json(
      { error: "Availability is unavailable" },
      { status: 503 },
    );
  return NextResponse.json(
    { dates: (data || []).map((x) => x.date) },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
