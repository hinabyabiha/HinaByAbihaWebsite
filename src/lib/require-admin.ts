import { redirect } from "next/navigation";
import { getSupabaseServer } from "@/lib/supabase-server";

/** Enforce the owner session while rendering every private admin page. */
export async function requireAdmin() {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const auth = await getSupabaseServer();
  if (!auth || !expectedEmail) redirect("/admin/login");

  const {
    data: { user },
    error,
  } = await auth.auth.getUser();

  if (error || !user || user.email?.trim().toLowerCase() !== expectedEmail)
    redirect("/admin/login");

  return user;
}
