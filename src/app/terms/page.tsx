import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
export const metadata: Metadata = { title: "Terms" };
export default async function Terms() {
  const s = await getSettings();
  return (
    <article className="legal-page">
      <span className="eyebrow">A FEW GENTLE GUIDELINES</span>
      <h1>
        Terms of <em>service.</em>
      </h1>
      <p>
        Submitting a request to {s.businessName} is an enquiry, not a confirmed
        appointment. A date is reserved only after Abiha confirms it directly.
      </p>
      <h2>Pricing and travel</h2>
      <p>
        Prices shown are starting estimates and may change with design coverage,
        number of people and travel. A final quote is shared before confirming a
        service.
      </p>
      <h2>Deposits and cancellations</h2>
      <p>
        Any advance payment or cancellation arrangements will be explained with
        your quote. Please contact Abiha as early as possible if your plans
        change.
      </p>
      <h2>Contact</h2>
      <p>
        Questions? Reach Abiha at <a href={`mailto:${s.email}`}>{s.email}</a> or
        through the WhatsApp link on this site.
      </p>
    </article>
  );
}
