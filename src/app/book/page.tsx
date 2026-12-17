import { BookingForm } from "@/components/booking-form";
import { getSettings } from "@/lib/settings";
import type { Metadata } from "next";
import { ArrowUpRight, Flower2 } from "lucide-react";
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: "Book an Appointment",
    description: `Request a mehndi appointment or quote from ${s.artistName}.`,
  };
}
export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; design?: string }>;
}) {
  const s = await getSettings();
  const params = await searchParams;
  return (
    <section className="booking-page">
      <div className="booking-intro">
        <span className="eyebrow">LET&apos;S MAKE IT A MOMENT</span>
        <h1>
          Tell me what
          <br />
          <em>you&apos;re dreaming of.</em>
        </h1>
        <p>
          Share a few details and I&apos;ll get back to you personally.{" "}
          {s.onlineRequestsNote !== false
            ? `Requests are accepted 24/7; I reply during ${s.workingHours}.`
            : `I reply during ${s.workingHours}.`}
        </p>
        <div className="booking-details">
          <span><Flower2 size={25} strokeWidth={1.5} aria-hidden="true" /></span>
          <div>
            <b>Based in {s.serviceAreas.join(", ")}</b>
            <small>Travel options can be discussed for your event.</small>
          </div>
        </div>
      </div>
      {s.acceptingBookings ? (
        <BookingForm
          packageName={params.package}
          designName={params.design}
          whatsapp={s.whatsapp}
          artistName={s.artistName}
          whatsappMessage={s.whatsappMessage || s.tagline}
          onlineRequestsNote={s.onlineRequestsNote !== false}
          workingHours={s.workingHours}
          minimumNoticeDays={s.minimumNoticeDays || 0}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
        />
      ) : (
        <div className="booking-success">
          <span className="eyebrow">A LITTLE PAUSE</span>
          <h2>Requests are resting for a moment.</h2>
          <p>{s.closedMessage}</p>
          <a
            className="button button-dark"
            href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(s.whatsappMessage || "")}`}
          >
            Chat on WhatsApp <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
