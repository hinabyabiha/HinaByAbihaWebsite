import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
export async function GET() {
  const settings = await getSettings();
  if (settings.logoUrl && /^https:\/\//i.test(settings.logoUrl))
    return NextResponse.redirect(settings.logoUrl);
  return new NextResponse(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#fbf6ef"/><path d="M32 8l4.5 13.2L49 14l-7.2 12.5L56 31l-14.2 4.2L49 48l-12.5-7.2L32 55l-4.5-14.2L15 48l7.2-12.5L8 31l14.2-4.5L15 14l12.5 7.2z" fill="#a34d32"/><circle cx="32" cy="31" r="5" fill="#c3a064"/></svg>`,
    {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}
