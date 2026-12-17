"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import { Leaf } from "lucide-react";
export function LoginForm({
  businessName,
}: {
  businessName: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setError(
        "Admin sign in is not configured yet. Add Supabase keys to your environment.",
      );
      setBusy(false);
      return;
    }
    const supabase = createBrowserClient(url, key);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setError("We couldn't sign you in. Check your details and try again.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }
  return (
    <main className="login-page">
      <Link className="wordmark" href="/">
        <span className="logo-mark"><Leaf size={19} aria-hidden="true" /></span>
        <span>
          {businessName}
          <small>OWNER STUDIO</small>
        </span>
      </Link>
      <form className="login-card" onSubmit={submit}>
        <span className="eyebrow">A WARM WELCOME BACK</span>
        <h1>
          Your studio,
          <br />
          <em>at a glance.</em>
        </h1>
        <p>Sign in to manage your designs, dates and requests.</p>
        {error && (
          <div className="login-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button className="button button-dark" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
        <Link href="/admin/forgot-password">Forgot password?</Link>
      </form>
      <Link href="/" className="text-link">
         Back to the website
      </Link>
    </main>
  );
}
