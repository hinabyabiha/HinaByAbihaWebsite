import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
        Back to the beginning <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
