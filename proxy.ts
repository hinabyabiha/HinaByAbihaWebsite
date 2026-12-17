import { createServerClient } from "@supabase/ssr";
import type { SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase-env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const publicAuthRoute = [
    "/admin/login",
    "/admin/forgot-password",
    "/admin/reset-password",
  ].includes(request.nextUrl.pathname);
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!url || !key || !admin) {
    if (request.nextUrl.pathname.startsWith("/admin") && !publicAuthRoute)
      return NextResponse.redirect(
        new URL("/admin/login?setup=1", request.url),
      );
    return response;
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values: Parameters<SetAllCookies>[0]) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (request.nextUrl.pathname.startsWith("/admin") && !publicAuthRoute) {
    if (!user || user.email?.toLowerCase() !== admin) {
      await supabase.auth.signOut();
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }
  if (
    request.nextUrl.pathname === "/admin/login" &&
    user?.email?.toLowerCase() === admin
  )
    return NextResponse.redirect(new URL("/admin", request.url));
  return response;
}
export const config = { matcher: ["/admin/:path*"] };
