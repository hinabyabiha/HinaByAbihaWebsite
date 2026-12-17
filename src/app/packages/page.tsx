import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Flower2 } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { getPublicAddons, getPublicPackages } from "@/lib/public-data";
export const metadata: Metadata = {
  title: "Packages",
  description: "Thoughtful mehndi packages for your special moments.",
};
export default async function Packages() {
  const [s, items, addons] = await Promise.all([
    getSettings(),
    getPublicPackages(),
    getPublicAddons(),
  ]);
  const price = (type: string, amount: number | null) =>
    type === "quote"
      ? "Contact for a quote"
      : `${type === "from" ? "Starting from " : ""}${s.currency} ${Number(amount || 0).toLocaleString()}`;
  return (
    <div className="subpage packages-page">
      <span className="eyebrow">GOOD THINGS, MADE PERSONAL</span>
      <h1>
        Find your <em>kind of beautiful.</em>
      </h1>
      <p className="subpage-intro">
        A starting point for your celebration. Every package can be tailored to
        your occasion.
      </p>
      {items.length ? (
        <div className="package-grid">
          {items.map((p) => (
            <article
              className={`package-card ${p.badge ? "popular" : ""}`}
              key={p.id}
            >
              {p.badge && <span className="package-badge">{p.badge}</span>}
              {p.image_url && (
                <Image
                  className="package-image"
                  src={p.image_url}
                  alt={p.name}
                  width={720}
                  height={420}
                />
              )}
              <span className="eyebrow">{p.duration || "MADE PERSONAL"}</span>
              <h2>{p.name}</h2>
              <p>{p.short_description}</p>
              <strong>{price(p.price_type, p.price)}</strong>
              <ul>
                {p.includes.map((i) => (
                  <li key={i}>
                    <Check size={14} />
                    {i}
                  </li>
                ))}
              </ul>
              <div className="package-actions">
                <Link
                  className="button button-dark"
                  href={`/book?package=${encodeURIComponent(p.name)}`}
                >
                  Book this package <ArrowUpRight size={15} />
                </Link>
                <a
                  href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hi ${s.artistName}, could you tell me more about the ${p.name} package?`)}`}
                >
                  Ask on WhatsApp <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="public-empty">
          <span><Flower2 size={28} strokeWidth={1.5} aria-hidden="true" /></span>
          <h2>Packages are being prepared.</h2>
          <p>Send a note to talk through a custom design and price.</p>
          <Link className="button button-dark" href="/book">
            Ask for a quote <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}
      {addons.length > 0 && (
        <section className="addons-section">
          <span className="eyebrow">THE LITTLE EXTRAS</span>
          <h2>
            Add-ons <em>& details.</em>
          </h2>
          <div className="addon-grid">
            {addons.map((a) => (
              <article key={a.id}>
                <b>{a.name}</b>
                <span>
                  {a.price !== null
                    ? `${s.currency} ${Number(a.price).toLocaleString()}`
                    : a.price_note || "Ask for a quote"}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className="policy-note">{s.policyNote}</p>
    </div>
  );
}
