import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Flower2 } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = [
    settings.instagram && [
      "Instagram",
      `https://instagram.com/${settings.instagram.replace("@", "")}`,
    ],
    settings.tiktok && ["TikTok", settings.tiktok],
    settings.facebook && ["Facebook", settings.facebook],
    settings.youtube && ["YouTube", settings.youtube],
  ].filter(Boolean) as string[][];
  return (
    <footer className="footer">
      <div>
        <Link className="wordmark footer-logo" href="/">
          {settings.logoUrl ? (
            <Image
              className="brand-logo"
              src={settings.logoUrl}
              alt={settings.businessName}
              width={170}
              height={52}
            />
          ) : (
            <>
              <span className="logo-mark" aria-hidden="true"><Flower2 size={23} strokeWidth={1.5} /></span>
              <span>
                {settings.businessName}
                <small>{settings.tagline}</small>
              </span>
            </>
          )}
        </Link>
        <p>{settings.tagline}.</p>
      </div>
      <div>
        <span className="eyebrow">FIND ME</span>
        {socials.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noreferrer">
            {name} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        ))}
        <a
          href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(settings.whatsappMessage || "")}`}
        >
          WhatsApp <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
      <div>
        <span className="eyebrow">VISIT & CONNECT</span>
        <p>{settings.serviceAreas.join(", ")}</p>
        <p>{settings.workingHours}</p>
        <a href={`mailto:${settings.email}`}>{settings.email}</a>
        {settings.phone && (
          <a href={`tel:${settings.phone}`}>{settings.phone}</a>
        )}
      </div>
      <div className="footer-legal">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </div>
      <div className="footer-bottom">
        Copyright {new Date().getFullYear()} {settings.businessName}.{" "}
        {settings.serviceAreas[0] || ""}
      </div>
    </footer>
  );
}
