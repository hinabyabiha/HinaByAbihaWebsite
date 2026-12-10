"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="not-found">
      <span className="eyebrow">A SMALL PAUSE</span>
      <h1>
        Let&apos;s try <em>that again.</em>
      </h1>
      <p>Something interrupted the page. Your request hasn&apos;t been lost.</p>
      <button className="button button-dark" onClick={reset}>
        Try again ↻
      </button>
    </div>
  );
}
