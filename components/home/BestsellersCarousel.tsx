"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Product } from "@/lib/types";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import ProductCard from "../product/ProductCard";

const TRACK_CLASSES = "no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto outline-none";
const ITEM_CLASSES = "w-[70%] shrink-0 snap-start sm:w-[44%] lg:w-[31%]";

/**
 * The Bestsellers strip: a horizontal scroll-snap track (native touch/trackpad
 * scrolling), 44px gold-outline arrow buttons that scroll by one card width
 * and disable at the ends, arrow-key navigation when the track is focused,
 * and a thin progress line that fills with the scroll position.
 */
interface BestsellersCarouselProps {
  products: Product[];
  labelledBy: string;
  /** Ids to mark "New" (the page caps this at a few labels across the whole home page). */
  labelledIds?: ReadonlySet<string>;
}

export default function BestsellersCarousel({ products, labelledBy, labelledIds }: BestsellersCarouselProps) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max <= 0 ? 0 : el.scrollLeft / max);
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
  }, []);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(":scope > div");
    const amount = (card?.getBoundingClientRect().width ?? el.clientWidth * 0.44) + 20;
    el.scrollBy({ left: dir * amount, behavior: reduce ? "auto" : "smooth" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  return (
    <div>
      <div className="container-luxe mb-5 flex justify-end gap-3">
        <ArrowButton direction="prev" trackId={trackId} disabled={atStart} onClick={() => scrollByCard(-1)} />
        <ArrowButton direction="next" trackId={trackId} disabled={atEnd} onClick={() => scrollByCard(1)} />
      </div>

      <div
        ref={trackRef}
        id={trackId}
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className={`${TRACK_CLASSES} px-5 scroll-px-5 md:px-10 md:scroll-px-10 xl:px-[max(4rem,calc((100vw-88rem)/2+4rem))] xl:scroll-px-[max(4rem,calc((100vw-88rem)/2+4rem))]`}
      >
        {products.map((product, i) => (
          <div key={product.id} className={ITEM_CLASSES}>
            <ProductCard
              product={product}
              size="large"
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 70vw"
              priority={i === 0}
              label={labelledIds?.has(product.id) ? "New" : undefined}
            />
          </div>
        ))}
      </div>

      <div className="container-luxe mt-7">
        <div aria-hidden className="h-px w-full bg-line">
          <div className="h-px bg-gold transition-[width] duration-200" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

function ArrowButton({
  direction,
  trackId,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  trackId: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Scroll to previous pieces" : "Scroll to next pieces"}
      aria-controls={trackId}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 shrink-0 place-items-center border border-gold/60 text-charcoal transition-colors duration-500 hover:border-gold hover:text-gold disabled:opacity-30 disabled:hover:border-gold/60 disabled:hover:text-charcoal"
    >
      <Icon aria-hidden strokeWidth={1} className="size-5" />
    </button>
  );
}
