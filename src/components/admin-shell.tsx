"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import {
  CalendarDays,
  CircleHelp,
  ExternalLink,
  Flower2,
  Heart,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Settings,
  Tags,
} from "lucide-react";

const nav = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Designs", href: "/admin/designs", Icon: Image },
  { label: "Inquiries", href: "/admin/inquiries", Icon: Mail },
  { label: "Packages", href: "/admin/packages", Icon: Package },
  { label: "Availability", href: "/admin/availability", Icon: CalendarDays },
  { label: "Categories", href: "/admin/categories", Icon: Tags },
  { label: "Testimonials", href: "/admin/testimonials", Icon: Heart },
  { label: "FAQs", href: "/admin/faqs", Icon: CircleHelp },
  { label: "Site settings", href: "/admin/settings", Icon: Settings },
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
    if (url && key) await createBrowserClient(url, key).auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="wordmark" href="/admin">
          <span className="logo-mark">
            <Flower2 size={20} aria-hidden="true" />
          </span>
          <span>
            {businessName}
            <small>OWNER STUDIO</small>
          </span>
        </Link>
        <nav aria-label="Admin navigation">
          {nav.map(({ label, href, Icon }) => (
            <Link
              key={href}
              className={path === href ? "active" : ""}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="admin-logout">
          <LogOut size={17} aria-hidden="true" /> <span>Sign out</span>
        </button>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <span>
            {businessName} <b>/</b>{" "}
            {nav.find(({ href }) => href === path)?.label || "Studio"}
          </span>
          <Link href="/">
            View website <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </header>
        {children}
      </div>
      <nav className="admin-mobile-nav" aria-label="Admin navigation">
        {nav.slice(0, 5).map(({ label, href, Icon }) => (
          <Link
            key={href}
            className={path === href ? "active" : ""}
            href={href}
            aria-current={path === href ? "page" : undefined}
          >
            <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
            <small>{label}</small>
          </Link>
        ))}
      </nav>
    </div>
  );
}
