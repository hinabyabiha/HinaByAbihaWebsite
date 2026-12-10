import Link from "next/link";
export default function NotFound() {
  return (
    <div className="not-found">
      <span className="eyebrow">A LITTLE DETOUR</span>
      <h1>
        This page wandered
        <br />
        <em>off the vine.</em>
      </h1>
      <p>Let&apos;s get you back to the good stuff.</p>
      <Link href="/" className="button button-dark">
        Back to the beginning ↗
      </Link>
    </div>
  );
}
