"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import type { OccasionEntry } from "@/lib/occasions";

/**
 * Large Playfair occasion links, separated by thin gold rules. Desktop
 * pointer: a small photo for the hovered/focused occasion follows the
 * cursor. Touch (no fine hover): each row shows a small static thumbnail
 * instead (the `can-hover` media query covers both).
 */
export default function OccasionLinks({ occasions }: { occasions: OccasionEntry[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const activeOccasion = occasions.find((o) => o.value === active);

  return (
    <div ref={containerRef} className="relative" onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
      <ul className="divide-y divide-gold/25 border-y border-gold/25">
        {occasions.map((o) => (
          <li key={o.value}>
            <Link
              href={`/shop?occasion=${o.value}`}
              aria-label={`Shop ${o.label}`}
              onMouseEnter={() => setActive(o.value)}
              onFocus={() => setActive(o.value)}
              onBlur={() => setActive(null)}
              className="group flex items-center justify-between gap-6 py-7 md:py-9"
            >
              <span className="font-serif text-[2.25rem] leading-none transition-colors duration-500 group-hover:text-maroon sm:text-[3rem] md:text-[4rem] lg:text-[5rem] xl:text-[6rem]">
                {o.label}
              </span>
              <span className="relative flex size-16 shrink-0 overflow-hidden bg-ivory can-hover:hidden sm:size-20">
                <Image src={o.image.src} alt="" aria-hidden fill sizes="80px" className="object-cover mix-blend-multiply" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {activeOccasion && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 hidden size-40 -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-0 transition-opacity duration-500 can-hover:block can-hover:opacity-100"
          style={{ left: pos.x, top: pos.y }}
        >
          <Image src={activeOccasion.image.src} alt="" fill sizes="160px" className="object-cover mix-blend-multiply" />
        </div>
      )}
    </div>
  );
}
