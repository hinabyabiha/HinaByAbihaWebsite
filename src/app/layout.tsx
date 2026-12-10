import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { PublicChrome } from "@/components/public-chrome";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const title =
    settings.siteTitle || `${settings.businessName} — ${settings.tagline}`;
  const description = settings.seoDescription || settings.tagline;
  return {
    title: { default: title, template: `%s | ${settings.businessName}` },
    description,
    verification: settings.googleVerification
      ? { google: settings.googleVerification }
      : undefined,
    openGraph: {
      title: settings.businessName,
      description,
      type: "website",
      images: settings.shareImage ? [settings.shareImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.businessName,
      description,
      images: settings.shareImage ? [settings.shareImage] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  return (
    <html lang="en">
      <body>
        <PublicChrome settings={settings}>
          <main>{children}</main>
        </PublicChrome>
      </body>
    </html>
  );
}
