"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
      key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("Password recovery is not configured yet.");
      setBusy(false);
      return;
    }
    const { error } = await createBrowserClient(
      url,
      key,
    ).auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setMessage(
      error
        ? "Unable to send a reset email. Please check the address and Supabase email settings."
        : "If this address belongs to the owner account, a reset link is on its way.",
    );
    setBusy(false);
  }
  return (
    <main className="login-page">
      <Link className="wordmark" href="/">
        Hina by Abiha
      </Link>
      <form className="login-card" onSubmit={submit}>
        <span className="eyebrow">ACCOUNT RECOVERY</span>
        <h1>
          Reset your
          <br />
          <em>password.</em>
        </h1>
        <p>Enter the owner account email to receive a secure reset link.</p>
        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="button button-dark" disabled={busy}>
          {busy ? "Sending..." : "Send reset link"}
        </button>
        {message && <p role="status">{message}</p>}
        <Link href="/admin/login">Back to sign in</Link>
      </form>
    </main>
  );
}
