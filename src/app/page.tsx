import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Flower2, Quote, Star } from "lucide-react";
import { getSettings } from "@/lib/settings";
import {
  getPublicCategories,
  getPublicDesigns,
  getPublicFaqs,
  getPublicPackages,
  getPublicTestimonials,
} from "@/lib/public-data";
import { FaqList } from "@/components/faq-list";

export default async function Home() {
  const [s, designs, categories, packages, faqs, reviews] = await Promise.all([
    getSettings(),
    getPublicDesigns(),
    getPublicCategories(),
    getPublicPackages(),
    getPublicFaqs(),
    getPublicTestimonials(),
  ]);
  const backupWorkImage =
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85";
  const works = designs
    .filter((d) => d.is_featured)
    .slice(0, 3)
    .map((d, i) => ({
      title: d.title,
      type: (d.categories?.name || d.tags[0] || "MEHNDI").toUpperCase(),
      image:
        d.thumbnail_url ||
        [
          "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85",
          backupWorkImage,
          "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85",
        ][i],
      shape: i === 1 ? "round" : "arch",
      href: `/gallery/${d.slug}`,
    }));
  const placeholderWorks = [
    {
      title: "The bridal story",
      type: "BRIDAL  /  INDO-ARABIC",
      image:
        "https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1000&q=85",
      shape: "arch",
      href: "/gallery",
    },
    {
      title: "Little celebrations",
      type: "FESTIVE  /  MINIMAL",
      image:
        "https://images.unsplash.com/photo-1610173826608-bd1d4d4c3b5f?auto=format&fit=crop&w=1000&q=85",
      shape: "round",
      href: "/gallery",
    },
    {
      title: "Made for her moment",
      type: "BRIDAL  /  DETAIL",
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85",
      shape: "arch",
      href: "/gallery",
    },
  ];
  const featuredWorks = works.length ? works : placeholderWorks;
  const hours = s.workingHours.match(
    /(\d{1,2}:\d{2})\s*(AM|PM)\s*(?:to|-)\s*(\d{1,2}:\d{2})\s*(AM|PM)/i,
  );
  const to24 = (time: string, ampm: string) => {
    let h = Number(time.split(":")[0]);
    const m = Number(time.split(":")[1]);
    if (ampm.toUpperCase() === "PM" && h < 12) h += 12;
    if (ampm.toUpperCase() === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };
  const socials = [
    s.instagram ? `https://instagram.com/${s.instagram.replace("@", "")}` : "",
    s.tiktok,
    s.facebook,
    s.youtube,
  ].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: s.businessName,
    description: s.tagline,
    telephone: `+${s.whatsapp}`,
    areaServed: s.serviceAreas,
    openingHours: hours
      ? `Mo-Su ${to24(hours[1], hours[2])}-${to24(hours[3], hours[4])}`
      : undefined,
    sameAs: socials,
    url: process.env.NEXT_PUBLIC_SITE_URL,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <i /> {s.brandDescription || s.tagline}
          </span>
          <h1>
            {s.heroTitle.split(".")[0]}
            <br />
            <em>{s.heroTitle.split(".").slice(1).join(".").trim()}</em>
          </h1>
          <p>{s.heroSubtitle}</p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/book">
              {s.heroPrimaryText || "Book Now"} <ArrowUpRight size={16} />
            </Link>
            <Link className="text-link" href="/gallery">
              {s.heroSecondaryText || "View Portfolio"} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-proof">
            <span className="proof-flower" aria-hidden="true"><Flower2 size={27} strokeWidth={1.4} /></span>
            <span>
              {s.highlights?.[1] || s.tagline}
              <br />
              <b>{s.highlights?.[2] || s.businessName}</b>
            </span>
            <span className="proof-rule" />
            <span>
              <b>{s.yearsExperience} years</b>
              <br />
              of creating with care
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div
            className="hero-photo"
            role="img"
            aria-label={`${s.artistName} mehndi portfolio`}
          >
            <div className="photo-caption">
              <span>{s.yearsExperience} YEARS</span>
              <span>{s.serviceAreas[0] || s.businessName}</span>
            </div>
          </div>
          <div className="hero-stamp">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <path
                  id="circle"
                  d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                />
              </defs>
              <text>
                <textPath href="#circle">
                  {s.businessName.toUpperCase()}  /  {s.tagline.toUpperCase()}{" "}
                   / {" "}
                </textPath>
              </text>
            </svg>
            <span aria-hidden="true"><Flower2 size={20} strokeWidth={1.4} /></span>
          </div>
          <div className="hero-note">
            {s.artistName}
            <br />
            <em>{s.tagline}</em>
          </div>
        </div>
        <div className="hero-bottom">
          <span>{s.serviceAreas.join("  /  ").toUpperCase()}</span>
          <a href="#work">
            <ArrowDown size={15} /> SCROLL TO EXPLORE
          </a>
        </div>
      </section>
      <section className="intro-band">
        <span aria-hidden="true"><Flower2 size={20} strokeWidth={1.4} /></span>
        <p>
          Every line has a feeling.
          <br />
          <em>Every hand tells a story.</em>
        </p>
        <span aria-hidden="true"><Flower2 size={20} strokeWidth={1.4} /></span>
      </section>
      <section className="section work-section" id="work">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A FEW FAVOURITES</span>
            <h2>
              Ink, intricate <em>& intentional.</em>
            </h2>
          </div>
          <Link className="text-link" href="/gallery">
            See all designs <ArrowRight size={16} />
          </Link>
        </div>
        <div className="work-grid">
          {featuredWorks.map((work, i) => (
            <Link
              href={work.href}
              className={`work-card ${work.shape}`}
              key={work.title}
            >
              <div
                className="work-image"
                role="img"
                aria-label={work.title}
                style={{
                  backgroundImage: `url('${work.image}'), url('${backupWorkImage}')`,
                }}
              >
                <span className="work-number">0{i + 1}</span>
                <span className="work-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </div>
              <div className="work-caption">
                <span className="eyebrow">{work.type}</span>
                <h3>{work.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {categories.length > 0 && (
        <section className="category-strip">
          <span className="eyebrow">A STYLE FOR EVERY STORY</span>
          <div>
            {categories.map((c) => (
              <Link key={c.id} href={`/gallery?category=${c.slug}`}>
                {c.name}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="experience-band">
        <div
          className="experience-image"
          role="img"
          aria-label={`${s.artistName}, mehndi artist`}
          style={
            s.artistPhotoUrl
              ? { backgroundImage: `url('${s.artistPhotoUrl}')` }
              : {}
          }
        />
        <div className="experience-copy">
          <span className="eyebrow">
            {s.artistName}  /  {s.yearsExperience} YEARS OF EXPERIENCE
          </span>
          <h2>{s.highlights?.[0] || s.tagline}</h2>
          <p>{s.about}</p>
          <Link className="button button-outline" href="/#about">
            About {s.artistName} <ArrowUpRight size={16} />
          </Link>
          <span className="experience-doodle" aria-hidden="true"><Flower2 size={220} strokeWidth={0.8} /></span>
        </div>
      </section>
      <section className="steps-section">
        <span className="eyebrow">SIMPLE AS CAN BE</span>
        <h2>
          Your moment, <em>beautifully planned.</em>
        </h2>
        <div className="steps-grid">
          {[
            [
              "01",
              "Tell me your story",
              "Share your date, occasion and the look you have in mind.",
            ],
            [
              "02",
              "Make it yours",
              "We'll find the design and package that feel just right.",
            ],
            [
              "03",
              "Settle into the moment",
              "I'll bring the details, you bring the excitement.",
            ],
            [
              "04",
              "Let it bloom",
              "A little care, a deep breath, and beautiful hands to show for it.",
            ],
          ].map(([n, title, copy]) => (
            <article key={n}>
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      {packages.some((p) => p.show_on_home) && (
        <section className="home-package-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A LOVELY PLACE TO BEGIN</span>
              <h2>
                Packages with <em>room for you.</em>
              </h2>
            </div>
            <Link className="text-link" href="/packages">
              All packages <ArrowRight size={15} />
            </Link>
          </div>
          <div className="home-package-row">
            {packages
              .filter((p) => p.show_on_home)
              .slice(0, 3)
              .map((p) => (
                <Link
                  className="home-package"
                  href={`/book?package=${encodeURIComponent(p.name)}`}
                  key={p.id}
                >
                  <span className="eyebrow">{p.badge || "MADE PERSONAL"}</span>
                  <h3>{p.name}</h3>
                  <p>{p.short_description}</p>
                  <b>
                    {p.price_type === "quote"
                      ? "Let's talk"
                      : `${p.price_type === "from" ? "From " : ""}${s.currency} ${Number(p.price || 0).toLocaleString()}`}
                  </b>
                </Link>
              ))}
          </div>
        </section>
      )}
      <section className="quote-section" id="about">
        <div className="quote-mark"><Quote size={50} strokeWidth={1.1} aria-hidden="true" /></div>
        <blockquote>{s.about}</blockquote>
        <div className="quote-credit">
          <span className="credit-line" /> {s.artistName}, the hands behind{" "}
          {s.businessName}
        </div>
        <span className="quote-flower" aria-hidden="true"><Flower2 size={180} strokeWidth={0.8} /></span>
      </section>
      {reviews.length > 0 && (
        <section className="review-section">
          <span className="eyebrow">KIND WORDS, REAL MOMENTS</span>
          <h2>
            Notes from <em>my lovely clients.</em>
          </h2>
          <div className="review-grid">
            {reviews.slice(0, 3).map((r) => (
              <article key={r.id}>
                <span className="review-rating" aria-label={`${r.rating || 5} out of 5 stars`}>{Array.from({ length: Math.min(5, r.rating || 5) }, (_, i) => <Star key={i} size={15} fill="currentColor" aria-hidden="true" />)}</span>
                <blockquote>{r.text}</blockquote>
                <b>{r.name}</b>
              </article>
            ))}
          </div>
        </section>
      )}
      {faqs.length > 0 && (
        <section className="home-faq">
          <div>
            <span className="eyebrow">A FEW THINGS YOU MIGHT WONDER</span>
            <h2>
              Little <em>questions.</em>
            </h2>
            <Link className="text-link" href="/book">
              Still curious? Ask me <ArrowRight size={14} />
            </Link>
          </div>
          <FaqList items={faqs.slice(0, 6)} />
        </section>
      )}
      <section className="booking-banner" id="contact">
        <div>
          <span className="eyebrow">YOUR DATE, YOUR DESIGN</span>
          <h2>
            Something lovely
            <br />
            <em>is just a message away.</em>
          </h2>
          <p>Taking appointments across {s.serviceAreas.join(", ")}.</p>
        </div>
        <Link className="button button-cream" href="/book">
          Let&apos;s make it happen <ArrowUpRight size={16} />
        </Link>
        <div className="banner-flower" aria-hidden="true"><Flower2 size={250} strokeWidth={0.8} /></div>
      </section>
    </>
  );
}
