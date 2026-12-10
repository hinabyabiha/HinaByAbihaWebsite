import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
export const metadata: Metadata = { title: "Privacy" };
export default async function Privacy() {
  const s = await getSettings();
  return (
    <article className="legal-page">
      <span className="eyebrow">THE IMPORTANT DETAILS</span>
      <h1>
        Privacy, <em>plainly.</em>
      </h1>
      <p>
        {s.businessName} uses information you send through the appointment form
        only to respond to your request, plan services and send relevant updates
        about that request.
      </p>
      <h2>What we collect</h2>
      <p>
        Your name, phone number, optional email, event details, message and any
        reference images you choose to share. The site does not use advertising
        trackers or analytics cookies by default.
      </p>
      <h2>How it is used</h2>
      <p>
        Your request is stored so Abiha can follow up. If email notifications
        are configured, request details are sent to the owner. Customer
        confirmation email is only sent when enabled.
      </p>
      <h2>Your choices</h2>
      <p>
        To ask about, correct or remove your request information, email{" "}
        <a href={`mailto:${s.email}`}>{s.email}</a>.
      </p>
      <p>Last updated: November 2026</p>
    </article>
  );
}
