import { Flower2 } from "lucide-react";
export default function Loading() {
  return (
    <div className="page-loading" aria-label="Loading">
      <span><Flower2 size={34} strokeWidth={1.4} /></span>
      <p>A little moment...</p>
    </div>
  );
}
