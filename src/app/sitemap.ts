import type { MetadataRoute } from "next";
import { getPublicDesigns } from "@/lib/public-data";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pages = [
    "",
    "/gallery",
    "/packages",
    "/book",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${url}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
    priority: path === "" ? 1 : 0.7,
  }));
  const designs = await getPublicDesigns();
  return [
    ...pages,
    ...designs.map((d) => ({
      url: `${url}/gallery/${d.slug}`,
      lastModified: new Date(d.created_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
