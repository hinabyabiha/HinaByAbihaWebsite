"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowUpRight, Check } from "lucide-react";
import Script from "next/script";
import { inquirySchema, type InquiryInput } from "@/lib/inquiry-schema";
declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        },
      ) => string;
      remove: (id: string) => void;
    };
  }
}
export function BookingForm({
  packageName,
  designName,
  whatsapp,
  artistName,
  whatsappMessage,
  turnstileSiteKey,
  workingHours,
  onlineRequestsNote = true,
  minimumNoticeDays = 0,
}: {
  packageName?: string;
  designName?: string;
  whatsapp: string;
  artistName: string;
  whatsappMessage: string;
  turnstileSiteKey: string;
  workingHours: string;
  onlineRequestsNote?: boolean;
  minimumNoticeDays?: number;
}) {
  const [done, setDone] = useState(false),
    [busy, setBusy] = useState(false),
    [token, setToken] = useState(""),
    [scriptReady, setScriptReady] = useState(false),
    [blocked, setBlocked] = useState<string[]>([]),
    [notice, setNotice] = useState(""),
    [requestSummary, setRequestSummary] = useState("");
  const { register, handleSubmit } = useForm<InquiryInput>({
    defaultValues: {
      type: "booking",
      package: packageName || "",
      design: designName || "",
      consent: false,
    },
  });
  const widget = useRef<HTMLDivElement>(null),
    widgetId = useRef<string | null>(null),
    fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch("/api/availability")
      .then((r) => r.json())
      .then((d) => setBlocked(d.dates || []))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (
      !turnstileSiteKey ||
      !scriptReady ||
      !widget.current ||
      !window.turnstile ||
      widgetId.current
    )
      return;
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: turnstileSiteKey,
      callback: setToken,
      "expired-callback": () => setToken(""),
    });
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
    };
  }, [turnstileSiteKey, scriptReady]);
  async function submit(values: InquiryInput) {
    setBusy(true);
    setNotice("");
    const parsed = inquirySchema.safeParse({
      ...values,
      turnstileToken: token,
    });
    if (!parsed.success) {
      setNotice(
        parsed.error.issues[0]?.message || "Please check the request details.",
      );
      setBusy(false);
      return;
    }
    const body: Record<string, unknown> = { ...parsed.data };
    const files = Array.from(fileInput.current?.files || []);
    setRequestSummary(
      `Hi ${artistName}, I just sent a ${values.type} request. ${[values.occasion, values.preferred_date, values.package, values.design].filter(Boolean).join("  /  ")}.`,
    );
    try {
      if (files.length) {
        if (files.length > 3)
          throw new Error("Please choose up to three reference images.");
        if (files.some((file) => file.size > 5 * 1024 * 1024))
          throw new Error("Each reference image must be under 5 MB.");
        const compressed = await Promise.all(files.map(compressImage));
        const uploads = new FormData();
        compressed.forEach((file) => uploads.append("files", file));
        const up = await fetch("/api/inquiries/upload", {
          method: "POST",
          body: uploads,
        });
        const uploaded = await up.json();
        if (!up.ok) throw new Error(uploaded.error || "Image upload failed.");
        body.reference_images = uploaded.paths;
      }
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Unable to send");
      setDone(true);
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : "Your request could not be sent.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <div className="booking-success">
        <div>
          <Check />
        </div>
        <h2>Your note is on its way.</h2>
        <p>
          Thank you for sharing your plans. {artistName} will be in touch during
          working hours.
        </p>
        <a
          className="button button-dark"
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(requestSummary || whatsappMessage)}`}
        >
          Chat on WhatsApp <ArrowUpRight size={15} />
        </a>
      </div>
    );
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + minimumNoticeDays);
  const min = minDate.toISOString().slice(0, 10);
  return (
    <form
      className="booking-form"
      onSubmit={(event) => {
        void handleSubmit(submit)(event);
      }}
    >
      <div className="form-switch">
        <label>
          <input type="radio" value="booking" {...register("type")} /> Book an
          appointment
        </label>
        <label>
          <input type="radio" value="quote" {...register("type")} /> Get a quote
        </label>
      </div>
      <label>
        YOUR NAME
        <input
          {...register("name")}
          required
          minLength={2}
          placeholder="How should I address you?"
        />
      </label>
      <div className="form-row">
        <label>
          PHONE NUMBER
          <input
            {...register("phone")}
            required
            type="tel"
            placeholder="+92 3XX XXXXXXX"
          />
        </label>
        <label>
          EMAIL <small>OPTIONAL</small>
          <input
            {...register("email")}
            type="email"
            placeholder="you@example.com"
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          OCCASION
          <select {...register("occasion")} defaultValue="">
            <option value="">Choose one</option>
            {["Bridal", "Engagement", "Eid", "Party", "Festival", "Other"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </label>
        <label>
          PREFERRED DATE
          <input
            {...register("preferred_date", {
              onChange: (e) => {
                if (blocked.includes(e.target.value))
                  e.target.setCustomValidity(
                    "This date is unavailable. Please choose another.",
                  );
                else e.target.setCustomValidity("");
              },
            })}
            type="date"
            min={min}
          />
          <small>
            Dates marked unavailable are blocked after you choose them.
          </small>
        </label>
      </div>
      <div className="form-row">
        <label>
          PACKAGE <small>OPTIONAL</small>
          <input
            {...register("package")}
            placeholder="Choose or tell me later"
          />
        </label>
        <label>
          REFERENCE DESIGN <small>OPTIONAL</small>
          <input {...register("design")} placeholder="A design you love" />
        </label>
      </div>
      <div className="form-row">
        <label>
          EVENT AREA
          <input
            {...register("location")}
            placeholder="Town or neighbourhood"
          />
        </label>
        <label>
          SERVICE TYPE
          <select {...register("service_mode")}>
            <option value="home_service">Please travel to me</option>
            <option value="studio">I&apos;ll come to the artist</option>
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          NUMBER OF PEOPLE
          <input
            {...register("people_count", {
              setValueAs: (v) => (v === "" ? undefined : Number(v)),
            })}
            type="number"
            min="1"
            max="100"
            placeholder="1"
          />
        </label>
        <label>
          DESIGN COVERAGE
          <select {...register("coverage")}>
            <option value="">Choose one</option>
            {["Hands only", "Hands + feet", "Full arms", "Other"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        BUDGET RANGE <small>OPTIONAL</small>
        <select {...register("budget")} defaultValue="">
          <option value="">Prefer to discuss</option>
          <option>Under PKR 5,000</option>
          <option>PKR 5,000-15,000</option>
          <option>PKR 15,000-30,000</option>
          <option>PKR 30,000+</option>
        </select>
      </label>
      <label>
        REFERENCE IMAGES <small>OPTIONAL  /  UP TO 3, 5 MB EACH</small>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => {
            if ((e.target.files?.length || 0) > 3) {
              setNotice("Please choose up to three reference images.");
              e.target.value = "";
            } else if (
              Array.from(e.target.files || []).some(
                (file) => file.size > 5 * 1024 * 1024,
              )
            ) {
              setNotice("Each reference image must be under 5 MB.");
              e.target.value = "";
            } else setNotice("");
          }}
        />
      </label>
      <label>
        A LITTLE MORE ABOUT IT
        <textarea
          {...register("message")}
          rows={4}
          placeholder="Your ideas, timing or anything else I should know..."
        />
      </label>
      <input
        className="honeypot"
        {...register("website")}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <label className="consent">
        <input type="checkbox" value="true" {...register("consent")} required />{" "}
        I agree to be contacted about this request.
      </label>
      {turnstileSiteKey && (
        <>
          <div ref={widget} className="turnstile-widget" />
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            strategy="afterInteractive"
            onReady={() => setScriptReady(true)}
          />
        </>
      )}
      <button className="button button-dark submit-button" disabled={busy}>
        {busy ? "Sending..." : "Send my request"}
        <ArrowUpRight size={16} />
      </button>
      <span className="form-footnote">
        {onlineRequestsNote ? "Requests are accepted 24/7. " : ""}We reply
        during working hours: {workingHours}.
      </span>
      {notice && (
        <p role="alert" className="form-error">
          {notice}
        </p>
      )}
    </form>
  );
}
async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process image");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not compress image"))),
      "image/webp",
      0.8,
    ),
  );
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
    type: "image/webp",
  });
}
