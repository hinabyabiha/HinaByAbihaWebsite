"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
export function AccountPassword() {
  const [pw, setPw] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function change() {
    setBusy(true);
    setMessage("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
      key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("Supabase is not configured.");
      setBusy(false);
      return;
    }
    const { error } = await createBrowserClient(url, key).auth.updateUser({
      password: pw,
    });
    setMessage(error ? error.message : "Password changed successfully.");
    if (!error) setPw("");
    setBusy(false);
  }
  return (
    <section className="settings-section">
      <span className="eyebrow">08 - ACCOUNT</span>
      <div className="settings-grid">
        <label>
          New password
          <input
            type="password"
            minLength={10}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="At least 10 characters"
          />
        </label>
        <div className="settings-test">
          <button
            type="button"
            disabled={busy || pw.length < 10}
            onClick={() => void change()}
          >
            {busy ? "Updating..." : "Change password"}
          </button>
          <span role="status">{message}</span>
        </div>
      </div>
    </section>
  );
}
