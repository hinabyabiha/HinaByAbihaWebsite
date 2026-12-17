"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, ArrowUpRight, Flower2 } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";

export function Header({ settings }: { settings: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["Gallery", "/gallery"],
    ["Packages", "/packages"],
    ["Our story", "/#about"],
    ["Contact", "/#contact"],
  ];
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" onClick={() => setOpen(false)}>
        {settings.logoUrl ? (
          <Image
            className="brand-logo"
            src={settings.logoUrl}
            alt={settings.businessName}
            width={190}
            height={56}
          />
        ) : (
          <>
            <span className="logo-mark" aria-hidden="true"><Flower2 size={23} strokeWidth={1.5} /></span>
            <span>
              {settings.businessName}
              <small>{settings.brandDescription || settings.tagline}</small>
            </span>
          </>
        )}
      </Link>
      <button
        className="menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? "nav-links open" : "nav-links"}>
        {links.map(([name, href]) => (
          <Link key={name} href={href} onClick={() => setOpen(false)}>
            {name}
          </Link>
        ))}
        <Link className="nav-cta" href="/book" onClick={() => setOpen(false)}>
          {settings.heroPrimaryText || "Book Now"} <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
