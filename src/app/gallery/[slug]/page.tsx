import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getDesignImages, getPublicDesigns } from "@/lib/public-data";
import { ShareButton } from "@/components/share-button";
import { DesignImageGallery } from "@/components/design-image-gallery";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const design = (await getPublicDesigns()).find((d) => d.slug === slug);
  if (!design) return { title: "Design not found" };
  return {
    title: design.title,
    description: design.short_description,
    openGraph: {
      title: design.title,
      description: design.short_description,
      images: design.thumbnail_url ? [design.thumbnail_url] : [],
    },
  };
}
export default async function DesignPage({ params }: Props) {
  const { slug } = await params;
  const designs = await getPublicDesigns();
  const d = designs.find((x) => x.slug === slug);
  if (!d) notFound();
  const [images] = await Promise.all([getDesignImages(d.id)]);
  const allImages = [
    ...(d.thumbnail_url
      ? [
          {
            id: "cover",
            url: d.thumbnail_url,
            alt_text: d.title,
            sort_order: 0,
          },
        ]
      : []),
    ...images,
  ].filter((x, i, a) => a.findIndex((y) => y.url === x.url) === i);
  const related = designs
    .filter(
      (x) =>
        x.id !== d.id &&
        (x.category_id === d.category_id ||
          x.tags.some((t) => d.tags.includes(t))),
    )
    .slice(0, 3);
  return (
    <article className="design-page">
      <Link href="/gallery" className="text-link">
        <ArrowLeft size={15} /> Back to the gallery
      </Link>
      <div className="design-hero">
        <div className="design-copy">
          <span className="eyebrow">
            {d.categories?.name || "HANDCRAFTED MEHNDI"}
          </span>
          <h1>{d.title}</h1>
          <p>{d.short_description}</p>
          <div className="design-actions">
            <Link
              className="button button-dark"
              href={`/book?design=${encodeURIComponent(d.title)}`}
            >
              Book this design <ArrowUpRight size={15} />
            </Link>
            <ShareButton title={d.title} />
          </div>
        </div>
        {d.thumbnail_url && (
          <Image
            className="design-main-image"
            src={d.thumbnail_url}
            alt={d.title}
            width={1000}
            height={1250}
          />
        )}
      </div>
      {d.description && (
        <div className="design-description">{d.description}</div>
      )}
      {allImages.length > 1 && (
        <DesignImageGallery
          images={allImages.map((i) => ({ url: i.url, alt_text: i.alt_text }))}
          title={d.title}
        />
      )}
      {d.tags.length > 0 && (
        <div className="design-tags">
          {d.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
      {related.length > 0 && (
        <section className="design-related">
          <span className="eyebrow">MORE TO FALL FOR</span>
          <h2>Related designs</h2>
          <div className="gallery-grid">
            {related.map((r) => (
              <Link
                className="gallery-tile"
                href={`/gallery/${r.slug}`}
                key={r.id}
              >
                <div
                  style={
                    r.thumbnail_url
                      ? { backgroundImage: `url("${r.thumbnail_url}")` }
                      : undefined
                  }
                />
                <span className="gallery-tile-info">
                  <span>{r.categories?.name || "MEHNDI DESIGN"}</span>
                  <b>{r.title}</b>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
