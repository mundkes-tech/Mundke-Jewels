"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { editorial } from "@/lib/images";
import { revealStyle } from "@/lib/use-reveal";
import type { Category } from "@/lib/types";

/** The generic "fine jewellery" photo shown on the unfiltered /shop view, reusing an already-vetted image. */
const DEFAULT_IMAGE = editorial.instagram[0];

const DEFAULT_TITLE = "The Collection";
const DEFAULT_SENTENCE =
  "Hallmarked gold, certified diamonds and heirloom craft, from everyday chains to bridal sets.";

interface ShopHeaderProps {
  category?: Category;
  count: number;
  query?: string;
}

/**
 * Image-led editorial header (replaces the old plain centred title block):
 * a full-bleed photo with a slow 12s settle-in zoom, a dark gradient for
 * legible cream text, a masked line reveal on the title, and the live piece
 * count. The navbar floats transparently over it (NavbarShell / Navbar.tsx).
 * Swaps photo and copy to the active category with a soft cross-fade;
 * disabled outright (no zoom, no mask, an instant cross-fade) under reduced
 * motion.
 */
export default function ShopHeader({ category, count, query }: ShopHeaderProps) {
  const reduce = useReducedMotion();
  const image = category?.image ?? DEFAULT_IMAGE;
  const title = category?.name ?? DEFAULT_TITLE;
  const sentence = category?.tagline ?? DEFAULT_SENTENCE;
  const key = category?.slug ?? "all";

  return (
    <header
      aria-labelledby="shop-header-title"
      className="relative isolate mt-[var(--announce-h)] flex min-h-[32svh] flex-col justify-end overflow-hidden bg-ink text-cream md:min-h-[38svh] lg:min-h-[40svh]"
    >
      {/* initial={false}: the photo is already visible in the server HTML, never waiting on
          hydration; only a category change after that crossfades (opacity) between photos. */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={key}
          className="absolute inset-0 -z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: reduce ? 1 : 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduce ? 0 : 12, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Image
              src={image.src}
              alt=""
              aria-hidden
              fill
              priority
              sizes="100vw"
              placeholder={image.blurDataURL ? "blur" : "empty"}
              blurDataURL={image.blurDataURL}
              className="object-cover"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Dark gradient: strong enough at the bottom to keep the cream text at 4.5:1+ contrast. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(0deg, rgba(20,16,15,0.85) 0%, rgba(20,16,15,0.6) 38%, rgba(20,16,15,0.18) 70%, rgba(20,16,15,0.05) 100%)",
        }}
      />

      <div className="container-luxe pb-9 pt-[calc(var(--nav-h)+0.75rem)] md:pb-11">
        <p
          style={revealStyle({ delay: 0, y: 16, duration: 0.7 })}
          className="fade-rise eyebrow flex items-center gap-4 text-gold-soft"
        >
          <span aria-hidden className="h-px w-8 bg-current opacity-80" />
          Fine Jewellery
        </p>

        {/*
         * First paint uses the same CSS `fade-rise` every other headline on the
         * site uses (lib/use-reveal.ts): it plays with no JavaScript, so the
         * title is never invisible while the page waits for hydration (the
         * convention Hero.tsx also follows, and for the same reason). framer's
         * own enter/exit (`initial={false}`, so it skips the first mount) only
         * takes over for the masked slide when the category changes afterwards.
         */}
        <h1 id="shop-header-title" className="mt-4 overflow-hidden text-[2.1rem] leading-[1.05] md:text-[3.1rem] lg:text-[3.6rem]">
          <AnimatePresence mode="sync" initial={false}>
            <motion.span
              key={key}
              style={revealStyle({ delay: 0.1, y: 20, duration: 0.8 })}
              className="fade-rise block"
              initial={{ y: reduce ? 0 : "100%" }}
              animate={{ y: 0 }}
              exit={{ y: reduce ? 0 : "-100%" }}
              transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              {title}
            </motion.span>
          </AnimatePresence>
        </h1>

        <p
          style={revealStyle({ delay: 0.22, y: 16, duration: 0.7 })}
          className="fade-rise mt-4 max-w-[46ch] text-[0.95rem] leading-relaxed text-cream/90 md:text-base"
        >
          {sentence}
        </p>

        <p
          style={revealStyle({ delay: 0.34, y: 12, duration: 0.7 })}
          className="fade-rise eyebrow mt-5 text-[0.62rem] tabular-nums tracking-[0.3em] text-cream/80"
          aria-live="polite"
        >
          {count} {count === 1 ? "piece" : "pieces"}
          {query ? <span className="normal-case tracking-normal"> for “{query}”</span> : null}
        </p>
      </div>
    </header>
  );
}
