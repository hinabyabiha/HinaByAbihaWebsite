"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {}
    }
  }
  return (
    <button
      className="button button-outline"
      onClick={share}
      aria-label={`Share ${title}`}
    >
      <Share2 size={14} />
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
