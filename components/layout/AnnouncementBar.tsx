"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { GoldQuote } from "@/lib/gold";
import { useIsClient } from "@/lib/use-is-client";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const MESSAGES = ["Complimentary shipping on orders above ₹10,000", "Lifetime exchange on gold"];
const TEXT = "eyebrow whitespace-nowrap text-center text-[0.56rem] leading-normal tracking-[0.16em] sm:text-[0.6rem] sm:tracking-[0.24em]";
const DISCLAIMER = "Indicative market rate. Final price includes making charges and GST.";
const INTERVAL_MS = 4500;

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const timeIST = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date(iso));

/**
 * The slim bar above the navbar (height: --announce-h).
 * Phones: the two messages and, when available, today's gold rate cross-fade.
 * sm–xl: both messages together, alternating with the gold rate.
 * xl+: everything in one row.
 * The gold quote arrives as a promise (the shell never waits for it); if it
 * resolves to null (no key, API down, nothing cached) the gold rate is simply
 * not shown.
 */
export default function AnnouncementBar({ gold }: { gold?: Promise<GoldQuote | null> }) {
  const reduce = useReducedMotion();
  const [quote, setQuote] = useState<GoldQuote | null>(null);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let live = true;
    gold?.then(
      (q) => live && setQuote(q),
      () => {}, // never surface gold-price trouble
    );
    return () => {
      live = false;
    };
  }, [gold]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setTick((t) => t + 1), reduce ? INTERVAL_MS * 1.5 : INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, reduce]);

  const onPause = useCallback(() => setPaused(true), []);
  const onResume = useCallback(() => setPaused(false), []);
  const pause = { onPause, onResume };
  const both = (
    <>
      {MESSAGES[0]}
      <span aria-hidden className="mx-3 text-gold">
        ·
      </span>
      {MESSAGES[1]}
    </>
  );

  const phoneSlides: ReactNode[] = [MESSAGES[0], MESSAGES[1], ...(quote ? [<GoldTicker key="g" quote={quote} compact {...pause} />] : [])];
  const tabletSlides: ReactNode[] = [both, ...(quote ? [<GoldTicker key="g" quote={quote} {...pause} />] : [])];

  return (
    <div className="relative flex h-[var(--announce-h)] items-center justify-center overflow-hidden bg-ink px-4 text-cream/85">
      {/* xl+: one row */}
      <div className={`${TEXT} hidden items-center xl:flex`}>
        <p>{both}</p>
        {quote && (
          <>
            <span aria-hidden className="mx-6 h-3 w-px bg-cream/20" />
            <GoldTicker quote={quote} {...pause} />
          </>
        )}
      </div>

      {/* sm–xl */}
      <Rotator className="hidden sm:block xl:hidden" slides={tabletSlides} index={tick} reduce={reduce} />

      {/* phones */}
      <Rotator className="sm:hidden" slides={phoneSlides} index={tick} reduce={reduce} />
    </div>
  );
}

function Rotator({ slides, index, reduce, className }: { slides: ReactNode[]; index: number; reduce: boolean; className: string }) {
  const i = index % slides.length;
  return (
    <div className={className} aria-live="off">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${i}/${slides.length}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`${TEXT} flex justify-center`}
        >
          {slides[i]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * "● Today's gold 22K ₹X / g · 24K ₹Y / g · Updated 14:05". Tabular numerals,
 * a still gold dot, and the disclaimer as a tooltip on hover or focus (tap on
 * phones). Rotation pauses while it is open.
 */
function GoldTicker({ quote, compact = false, onPause, onResume }: { quote: GoldQuote; compact?: boolean; onPause: () => void; onResume: () => void }) {
  const tipId = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const isClient = useIsClient();

  const open = () => {
    const r = ref.current?.getBoundingClientRect();
    // Centred under the ticker, kept inside the viewport (the tooltip is at most 18rem wide).
    if (r) setTip({ x: Math.min(Math.max(r.left + r.width / 2, 160), window.innerWidth - 160), y: r.bottom + 8 });
    onPause();
  };
  const close = () => {
    setTip(null);
    onResume();
  };

  // Close on scroll (the bar slides away) and on Escape.
  useEffect(() => {
    if (!tip) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tip]);

  // Unmounting while open (rotation, navigation): resume the rotation.
  useEffect(() => () => onResume(), [onResume]);

  const unit = <span className="normal-case tracking-normal">&thinsp;/&thinsp;g</span>;
  const time = timeIST(quote.quotedAt);

  return (
    <span
      ref={ref}
      tabIndex={0}
      aria-describedby={tipId}
      onMouseEnter={open}
      onMouseLeave={close}
      onFocus={open}
      onBlur={close}
      className="inline-flex cursor-default items-center gap-2.5 tabular-nums outline-offset-4"
    >
      <span aria-hidden className="size-1 shrink-0 rounded-full bg-gold" />
      <span className="text-gold-soft">{compact ? "Gold today" : "Today’s gold"}</span>
      <span>
        22K {inr(quote.perGram.k22)}
        {unit}
      </span>
      <span aria-hidden className="text-gold">
        ·
      </span>
      <span>
        24K {inr(quote.perGram.k24)}
        {unit}
      </span>
      {!compact && (
        <>
          <span aria-hidden className="text-gold">
            ·
          </span>
          <span className="text-cream/60">Updated {time}</span>
        </>
      )}
      <span id={tipId} className="sr-only">
        {`Updated ${time} IST. ${DISCLAIMER}`}
      </span>
      {isClient &&
        tip &&
        createPortal(
          <span
            role="tooltip"
            style={{ left: tip.x, top: tip.y }}
            className="pointer-events-none fixed z-[70] w-max max-w-[min(18rem,calc(100vw-2rem))] -translate-x-1/2 border border-gold/40 bg-ink px-4 py-3 text-left text-[0.72rem] leading-relaxed text-cream/85"
          >
            {DISCLAIMER}
            <span className="mt-1 block text-cream/50">
              Spot rate via {quote.provider}, {time} IST{quote.stale ? " (last available)" : ""}.
            </span>
          </span>,
          document.body,
        )}
    </span>
  );
}
