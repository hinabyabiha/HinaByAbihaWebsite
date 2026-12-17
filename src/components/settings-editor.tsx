"use client";
import { useMemo, useState } from "react";
import { ImagePlus, Save } from "lucide-react";
import { AccountPassword } from "@/components/account-password";
import type { SiteSettings } from "@/lib/settings";
type Form = Omit<SiteSettings, "serviceAreas" | "highlights"> & {
  serviceAreas: string;
  highlightsText: string;
};
export function SettingsEditor({ settings }: { settings: SiteSettings }) {
  const initial = useMemo<Form>(
    () => ({
      ...settings,
      serviceAreas: settings.serviceAreas.join(", "),
      highlightsText: (settings.highlights || []).join("\n"),
      notificationEmail: settings.notificationEmail || settings.email,
    }),
    [settings],
  );
  const [data, setData] = useState(initial),
    [baseline, setBaseline] = useState(initial),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const [test, setTest] = useState<Record<string, string>>({});
  const dirty = JSON.stringify(data) !== JSON.stringify(baseline);
  function field<K extends keyof Form>(key: K, value: Form[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    const { highlightsText, ...rest } = data;
    const payload = {
      ...rest,
      yearsExperience: Number(data.yearsExperience),
      minimumNoticeDays: Number(data.minimumNoticeDays),
      highlights: highlightsText
        .split(/\n|,/)
        .map((x) => x.trim())
        .filter(Boolean),
    };
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (res.ok) {
        setBaseline(data);
        setNotice("Your changes are saved and public pages refreshed.");
      } else setNotice(body.error || "Unable to save settings.");
    } catch {
      setNotice("Unable to save settings. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function upload(
    key: "artistPhotoUrl" | "shareImage" | "logoUrl",
    file?: File,
  ) {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    form.append("folder", "site");
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: form,
    });
    const body = await res.json();
    if (!res.ok) {
      setNotice(body.error || "Upload failed");
      return;
    }
    field(key, body.url);
    setNotice("Image uploaded. Save changes to publish it.");
  }
  async function testChannel(channel: "whatsapp" | "email") {
    setTest((v) => ({ ...v, [channel]: "Sending test..." }));
    try {
      const res = await fetch("/api/admin/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
      const body = await res.json();
      setTest((v) => ({
        ...v,
        [channel]: res.ok
          ? "Test notification sent."
          : body.error || "Test failed.",
      }));
    } catch {
      setTest((v) => ({ ...v, [channel]: "Test failed. Please retry." }));
    }
  }
  const input = (
    key: keyof Form,
    label: string,
    opts: { type?: string; help?: string; upload?: boolean } = {},
  ) => (
    <label>
      {label}
      {opts.help && <small>{opts.help}</small>}
      <input
        type={opts.type || "text"}
        value={String(data[key] ?? "")}
        onChange={(e) => field(key, e.target.value as Form[typeof key])}
      />
      {opts.upload && (
        <span className="settings-upload">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) =>
              void upload(
                key as "artistPhotoUrl" | "shareImage" | "logoUrl",
                e.target.files?.[0],
              )
            }
          />
          <ImagePlus size={14} /> Upload image
        </span>
      )}
    </label>
  );
  const textarea = (key: keyof Form, label: string, rows = 4) => (
    <label className="full">
      {label}
      <textarea
        rows={rows}
        value={String(data[key] ?? "")}
        onChange={(e) => field(key, e.target.value as Form[typeof key])}
      />
    </label>
  );
  const toggle = (key: keyof Form, label: string) => (
    <label className="settings-toggle">
      {label}
      <input
        type="checkbox"
        checked={Boolean(data[key])}
        onChange={(e) => field(key, e.target.checked as Form[typeof key])}
      />
    </label>
  );
  return (
    <form className="settings-form" onSubmit={save}>
      <div className="settings-section">
        <span className="eyebrow">01 - BRAND & HERO</span>
        <div className="settings-grid">
          {input("businessName", "Business name")}
          {input("tagline", "Tagline")}
          {input("brandDescription", "Short brand description")}
          {input("logoUrl", "Logo image URL", { upload: true })}
          {input("heroTitle", "Hero headline")}
          {input("heroSubtitle", "Hero subline")}
          {input("heroPrimaryText", "Primary button text")}
          {input("heroSecondaryText", "Secondary button text")}
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">02 - ABOUT THE ARTIST</span>
        <div className="settings-grid">
          {input("artistName", "Artist name")}
          {input("yearsExperience", "Years of experience", { type: "number" })}
          {input("artistPhotoUrl", "Artist photo", { upload: true })}
          {textarea("about", "About story", 7)}
          {textarea("highlightsText", "Highlights (one per line)", 3)}
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">03 - CONTACT & SOCIAL</span>
        <div className="settings-grid">
          {input("whatsapp", "WhatsApp number", {
            help: "International digits only, no + sign",
          })}
          {input("phone", "Phone number (optional)")}
          {input("email", "Contact email", { type: "email" })}
          {input("notificationEmail", "Owner notification email", {
            type: "email",
          })}
          {input("whatsappMessage", "WhatsApp message template")}
          {input("instagram", "Instagram handle")}
          {input("tiktok", "TikTok profile URL (optional)")}
          {input("facebook", "Facebook profile URL (optional)")}
          {input("youtube", "YouTube profile URL (optional)")}
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">04 - BUSINESS DETAILS</span>
        <div className="settings-grid">
          {input("serviceAreas", "Service areas", {
            help: "Separate locations with commas",
          })}
          {input("workingHours", "Working hours")}
          {input("currency", "Currency code or symbol")}
          {input("locationUrl", "Map or location link (optional)")}
          {toggle("onlineRequestsNote", "Show 24/7 online requests note")}
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">05 - BOOKINGS & POLICY</span>
        <div className="settings-grid">
          {toggle("acceptingBookings", "Accepting booking requests")}
          {input("minimumNoticeDays", "Minimum days notice", {
            type: "number",
          })}
          {textarea("closedMessage", "Message when requests are paused", 3)}
          {textarea("policyNote", "Advance payment and cancellation policy", 4)}
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">06 - NOTIFICATIONS</span>
        <div className="settings-grid">
          {toggle("notifyWhatsApp", "Send owner WhatsApp alerts")}
          {toggle("notifyOwnerEmail", "Send owner email alerts")}
          {toggle(
            "customerConfirmationEmail",
            "Send customer confirmation email",
          )}
          <p className="settings-help full">
            CallMeBot and Resend keys stay in server environment variables. The
            CallMeBot destination must be the number you activated with
            CallMeBot.
          </p>
          <div className="settings-test full">
            <button type="button" onClick={() => void testChannel("whatsapp")}>
              Send WhatsApp test
            </button>
            <span>{test.whatsapp}</span>
            <button type="button" onClick={() => void testChannel("email")}>
              Send email test
            </button>
            <span>{test.email}</span>
          </div>
        </div>
      </div>
      <div className="settings-section">
        <span className="eyebrow">07 - SEARCH & SHARING</span>
        <div className="settings-grid">
          {input("siteTitle", "Default site title")}
          {input("shareImage", "Social share image", { upload: true })}
          {textarea("seoDescription", "Default meta description", 3)}
          {input(
            "googleVerification",
            "Google Search Console verification code",
          )}
        </div>
      </div>
      <AccountPassword />
      <div className="settings-save">
        <span role="status">
          {notice || (dirty ? "You have unsaved changes." : "")}
        </span>
        <button className="button button-dark" disabled={busy || !dirty}>
          {busy ? (
            "Saving..."
          ) : (
            <>
              <Save size={14} /> Save changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}
