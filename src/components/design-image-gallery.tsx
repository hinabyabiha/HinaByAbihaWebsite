"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
type Image = { url: string; alt_text: string };
export function DesignImageGallery({
  images,
  title,
}: {
  images: Image[];
  title: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const move = useCallback(
    (d: number) => {
      setActive((i) =>
        i === null ? i : (i + d + images.length) % images.length,
      );
    },
    [images.length],
  );
  useEffect(() => {
    if (active === null) return;
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [active, images.length, move]);
  const touchStart = useRef(0);
  return (
    <>
      <div className="design-gallery-grid">
        {images.map((img, i) => (
          <button
            key={img.url}
            onClick={() => setActive(i)}
            aria-label={`Open ${title} photo ${i + 1}`}
          >
            <Image
              src={img.url}
              alt={img.alt_text || title}
              width={800}
              height={800}
            />
          </button>
        ))}
      </div>
      {active !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo viewer`}
          onClick={() => setActive(null)}
          onTouchStart={(e) => {
            touchStart.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
          }}
        >
          <button
            className="lightbox-close"
            onClick={() => setActive(null)}
            aria-label="Close image"
          >
            <X />
          </button>
          <button
            className="lightbox-prev"
            onClick={(e) => {
              e.stopPropagation();
              move(-1);
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft />
          </button>
          <Image
            src={images[active].url}
            alt={images[active].alt_text || title}
            onClick={(e) => e.stopPropagation()}
            width={1200}
            height={1200}
          />
          <button
            className="lightbox-next"
            onClick={(e) => {
              e.stopPropagation();
              move(1);
            }}
            aria-label="Next photo"
          >
            <ChevronRight />
          </button>
          <span>
            {active + 1} / {images.length}
          </span>
        </div>
      )}
    </>
  );
}
