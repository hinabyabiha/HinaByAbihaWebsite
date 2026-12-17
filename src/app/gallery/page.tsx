import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Search, Flower2 } from "lucide-react";
import { getPublicCategories, getPublicDesigns } from "@/lib/public-data";
import { getSettings } from "@/lib/settings";
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: "The Gallery",
    description: `Browse handcrafted mehndi designs by ${s.artistName}.`,
  };
}
export default async function Gallery({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [all, categories] = await Promise.all([
    getPublicDesigns(),
    getPublicCategories(),
  ]);
  const designs = all.filter(
    (d) =>
      (!params.category || d.categories?.slug === params.category) &&
      (!params.q ||
        `${d.title} ${d.short_description} ${(d.tags || []).join(" ")}`
          .toLowerCase()
          .includes(params.q.toLowerCase())),
  );
  return (
    <div className="subpage">
      <span className="eyebrow">A LITTLE INSPIRATION</span>
      <h1>
        Made by hand,
        <br />
        <em>meant for you.</em>
      </h1>
      <p className="subpage-intro">
        A collection of moments, patterns and tiny details. Find a little
        something that feels like you.
      </p>
      <form className="gallery-search" action="/gallery">
        <Search size={15} />
        <input name="q" defaultValue={params.q} placeholder="Search designs" />
        <button type="submit">Search</button>
      </form>
      <div className="filter-pills">
        <Link
          className={!params.category ? "selected" : ""}
          href={
            params.q ? `/gallery?q=${encodeURIComponent(params.q)}` : "/gallery"
          }
        >
          All designs
        </Link>
        {categories.map((c) => (
          <Link
            className={params.category === c.slug ? "selected" : ""}
            href={`/gallery?category=${encodeURIComponent(c.slug)}${params.q ? `&q=${encodeURIComponent(params.q)}` : ""}`}
            key={c.id}
          >
            {c.name}
          </Link>
        ))}
      </div>
      {designs.length ? (
        <div className="gallery-grid">
          {designs.map((d) => (
            <Link
              className="gallery-tile"
              href={`/gallery/${d.slug}`}
              key={d.id}
            >
              <div
                style={
                  d.thumbnail_url
                    ? { backgroundImage: `url("${d.thumbnail_url}")` }
                    : undefined
                }
                role="img"
                aria-label={d.title}
              />
              <span className="gallery-tile-info">
                <span>{d.categories?.name || "MEHNDI DESIGN"}</span>
                <b>{d.title}</b>
              </span>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      ) : (
        <div className="public-empty">
          <span><Flower2 size={28} strokeWidth={1.5} aria-hidden="true" /></span>
          <h2>
            {params.q || params.category
              ? "No designs matched just yet."
              : "The gallery is being prepared."}
          </h2>
          <p>
            {params.q || params.category
              ? "Try a different word or category."
              : "Abiha's published designs will bloom here soon."}
          </p>
        </div>
      )}
    </div>
  );
}
