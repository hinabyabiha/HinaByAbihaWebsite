"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
export default function ResetPassword() {
  const [pw, setPw] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
      key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("Password update is not configured.");
      setBusy(false);
      return;
    }
    const { error } = await createBrowserClient(url, key).auth.updateUser({
      password: pw,
    });
    setMessage(
      error
        ? "The reset link may have expired. Request another one."
        : "Password changed successfully.",
    );
    setBusy(false);
  }
  return (
    <main className="login-page">
      <Link className="wordmark" href="/">
        Hina by Abiha
      </Link>
      <form className="login-card" onSubmit={submit}>
        <span className="eyebrow">SECURE YOUR ACCOUNT</span>
        <h1>
          Choose a new
          <br />
          <em>password.</em>
        </h1>
        <label>
          New password
          <input
            type="password"
            minLength={10}
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
        </label>
        <button className="button button-dark" disabled={busy}>
          {busy ? "Saving..." : "Update password"}
        </button>
        {message && <p role="status">{message}</p>}
        <Link href="/admin/login">Back to sign in</Link>
      </form>
    </main>
  );
}
