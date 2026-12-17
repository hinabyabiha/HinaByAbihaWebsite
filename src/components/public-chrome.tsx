"use client";
import { usePathname } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
export function PublicChrome({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <>{children}</>;
  return (
    <>
      <Header settings={settings} />
      {children}
      <Footer settings={settings} />
      <a
        className="whatsapp-float"
        href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(settings.whatsappMessage || settings.tagline)}`}
        aria-label={`Chat with ${settings.artistName} on WhatsApp`}
      >
        <MessageCircle size={23} aria-hidden="true" />
      </a>
    </>
  );
}
