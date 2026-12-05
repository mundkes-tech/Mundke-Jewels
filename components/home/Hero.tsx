"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { getImageProps } from "next/image";
import { useRef } from "react";
import { heroImages, heroSrcSet } from "@/lib/hero-image";
import { revealStyle } from "@/lib/use-reveal";
import Button from "../ui/Button";

/**
 * Staggered rise of the copy, in CSS (`fade-rise`, globals.css): it plays from
 * the first paint, so the headline never waits for JavaScript. Reduced motion
 * turns it off in the stylesheet.
 */
const rise = (delay: number) => revealStyle({ delay, y: 26, duration: 0.85 });

/** Very faint film grain (SVG noise), layered at ~4% opacity. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const TRUST = ["BIS Hallmarked", "Certified Diamonds", "Since 1987"];

/** Keep in step with the `tab-portrait` variant in globals.css. */
const PORTRAIT_MEDIA = "(max-width: 767px), (max-width: 1199px) and (orientation: portrait)";

// Art direction: a portrait crop (jewellery high, dark floor below) on phones and
// portrait tablets, the full landscape photo everywhere else. Both are pre-sized local files served as-is,
// so the optimiser can never time out on the most important image on the site.
const shared = { alt: heroImages.alt, fill: true, sizes: "100vw", unoptimized: true, placeholder: "blur" } as const;
const desktopImg = getImageProps({ ...shared, src: heroImages.desktop.src, blurDataURL: heroImages.desktop.blurDataURL }).props;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const { scrollY } = useScroll();

  // Parallax capped at 40px; copy only fades after ~30% of the hero has scrolled.
  const imageY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 40]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 40]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.3, 0.8], [1, 1, reduce ? 1 : 0]);
  const indicatorOpacity = useTransform(scrollY, [0, 90], [1, 0]);

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate mt-[var(--announce-h)] flex min-h-[calc(100svh-var(--announce-h))] flex-col overflow-hidden bg-ink text-cream"
    >
      {/* Photo: very slow settle-in zoom (12s), then a gentle parallax drift */}
      {/* On very wide screens the frame runs 8% past the right edge, nudging the jewellery away from the headline. */}
      <motion.div style={{ y: imageY }} className="absolute -bottom-10 left-0 right-0 top-0 -z-20 min-[1700px]:-right-[8%]">
        <motion.div
          className="absolute inset-0"
          initial={{ scale: reduce ? 1 : 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: reduce ? 0 : 12, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <picture>
            <source media={PORTRAIT_MEDIA} srcSet={heroSrcSet.mobile} sizes="100vw" />
            <img
              {...desktopImg}
              srcSet={heroSrcSet.desktop}
              sizes="(min-width: 1700px) 108vw, 100vw"
              alt={heroImages.alt}
              loading="eager"
              fetchPriority="high"
              className="object-cover object-top short-phone:-translate-y-6 md:object-[70%_center] lg:object-center tab-portrait:object-[50%_22%]"
            />
          </picture>
        </motion.div>
      </motion.div>

      {/* Scrims: left-to-right from tablet up, bottom-up on phones; then a light floor, vignette and grain. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden md:block tab-portrait:hidden"
        style={{
          background: "linear-gradient(90deg, rgba(20,16,15,0.8) 0%, rgba(20,16,15,0.45) 40%, rgba(20,16,15,0) 75%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 md:hidden tab-portrait:block"
        style={{
          background:
            "linear-gradient(0deg, rgba(20,16,15,0.92) 0%, rgba(20,16,15,0.72) 40%, rgba(20,16,15,0.1) 62%, rgba(20,16,15,0) 100%)",
        }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-ink/60 to-transparent" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(ellipse 90% 80% at 62% 45%, transparent 55%, rgba(10,8,7,0.45) 100%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
        style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }}
      />

      {/* Copy, anchored lower-left and always clear of the navbar */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="container-luxe flex flex-1 flex-col justify-end pb-10 pt-[calc(var(--nav-h)+2.5rem)] short-phone:pb-6 md:pb-32 short:pb-[6.5rem] short:pt-[calc(var(--nav-h)+1.75rem)]"
      >
        <div className="max-w-[44rem]">
          <p style={rise(0.35)} className="fade-rise eyebrow mb-5 flex items-center gap-4 text-gold-soft short-phone:mb-3.5 md:mb-7">
            <span aria-hidden className="h-px w-10 bg-current" />
            The Heritage Collection
          </p>

          <h1
            id="hero-title"
            className="text-[clamp(2.4rem,4.6vw,4.5rem)] short-phone:text-[2.15rem] font-normal leading-[1.08] tracking-[-0.01em] text-cream"
          >
            <span style={rise(0.5)} className="fade-rise block">
              Gold that
            </span>
            <span style={rise(0.62)} className="fade-rise block">
              <em className="bg-gradient-to-r from-[#E8D3A0] via-[#D9BC80] to-gold bg-clip-text pr-[0.08em] text-transparent">
                remembers
              </em>{" "}
              every
            </span>
            <span style={rise(0.74)} className="fade-rise block">
              generation.
            </span>
          </h1>

          <p
            style={rise(0.9)}
            className="fade-rise mt-5 max-w-[44ch] text-[1.0625rem] leading-[1.65] text-cream/80 [@media(max-width:47.99rem)_and_(max-height:43.75rem)]:hidden short-phone:mt-3.5 short-phone:text-[0.95rem] short-phone:leading-[1.55] md:mt-7 short:mt-5"
          >
            Handcrafted in Pune since 1987. Hallmarked gold, certified diamonds and the patience of
            master karigars in every piece.
          </p>

          <div
            style={rise(1.02)}
            className="fade-rise mt-8 flex flex-col items-start gap-y-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-10 short-phone:mt-6 md:mt-10 short:mt-8"
          >
            <Button href="/shop" tone="light">
              Explore the Collection
            </Button>
            <Button href="/bridal" variant="text" tone="light">
              The Bridal Edit
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator: centred, fades away as soon as the page moves */}
      <motion.a
        href="#story"
        aria-label="Scroll to discover"
        style={{ opacity: indicatorOpacity }}
        className="absolute bottom-[4.75rem] left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 py-1 short:bottom-[4.25rem] short:gap-2.5 text-cream/70 transition-colors hover:text-gold-soft md:flex"
      >
        <span className="eyebrow text-[0.55rem]">Scroll</span>
        <span aria-hidden className="relative block h-12 w-px bg-cream/25 short:h-10">
          <span className="animate-scroll-dot absolute left-1/2 top-0 block size-[5px] -translate-x-1/2 rounded-full bg-gold-soft" />
        </span>
      </motion.a>

      {/* Trust strip over a faint gold hairline */}
      <div className="border-t border-gold/25">
        <ul className="container-luxe grid h-[3.25rem] grid-cols-3 items-center text-center">
          {TRUST.map((item) => (
            <li
              key={item}
              className="eyebrow text-[0.5rem] tracking-[0.12em] text-cream/70 min-[380px]:text-[0.52rem] min-[380px]:tracking-[0.18em] sm:text-[0.6rem] sm:tracking-[0.26em]"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
