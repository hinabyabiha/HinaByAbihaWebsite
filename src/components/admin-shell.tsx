"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
const nav = [
  ["Overview", "/admin", "âŒ‚"],
  ["Designs", "/admin/designs", "âœ³"],
  ["Inquiries", "/admin/inquiries", "âœ‰"],
  ["Packages", "/admin/packages", "â—‡"],
  ["Availability", "/admin/availability", "â–¦"],
  ["Categories", "/admin/categories", "â‹"],
  ["Testimonials", "/admin/testimonials", "â™¡"],
  ["FAQs", "/admin/faqs", "?"],
  ["Site settings", "/admin/settings", "âš™"],
];
export function AdminShell({
  children,
  businessName,
}: {
  children: React.ReactNode;
  businessName: string;
}) {
  const path = usePathname();
  const router = useRouter();
  if (
    [
      "/admin/login",
      "/admin/forgot-password",
      "/admin/reset-password",
    ].includes(path)
  )
    return <>{children}</>;
  async function logout() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      await createBrowserClient(url, key).auth.signOut();
    }
    router.replace("/admin/login");
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="wordmark" href="/admin">
          <span className="logo-mark">â‹</span>
          <span>
            {businessName}
            <small>OWNER STUDIO</small>
          </span>
        </Link>
        <nav>
          {nav.map(([label, href, icon]) => (
            <Link
              key={href}
              className={path === href ? "active" : ""}
              href={href}
            >
              <span>{icon}</span>
              {label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="admin-logout">
          â†— <span>Sign out</span>
        </button>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            {businessName} <b>/</b>{" "}
            {nav.find(([, href]) => href === path)?.[0] || "Studio"}
          </span>
          <Link href="/">View website â†—</Link>
        </header>
        {children}
      </div>
      <nav className="admin-mobile-nav">
        {nav.slice(0, 5).map(([label, href, icon]) => (
          <Link
            key={href}
            className={path === href ? "active" : ""}
            href={href}
          >
            <span>{icon}</span>
            <small>{label}</small>
          </Link>
        ))}
      </nav>
    </div>
  );
}
