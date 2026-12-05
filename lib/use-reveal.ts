"use client";

import { useLayoutEffect, type CSSProperties, type RefObject } from "react";

/*
 * Scroll reveal that never hides content in the server HTML.
 *
 * Elements carry the `fade-rise` class (globals.css): a CSS fade-and-rise that
 * plays from the first paint, so anything on screen at load appears without
 * waiting for JavaScript (hiding it until hydration delayed LCP by seconds on
 * phones). Once hydrated, elements still below the fold are hidden here and
 * revealed with a CSS transition when they scroll into view.
 *
 * The rise uses the `translate` property, not `transform`, so it never fights
 * framer-motion layout animations on the same element.
 */

export interface RevealOptions {
  /** Seconds before the animation starts (staggering). */
  delay?: number;
  /** Distance in px the element rises from. */
  y?: number;
  /** Seconds. */
  duration?: number;
  /** IntersectionObserver rootMargin, e.g. "0px 0px -12% 0px". */
  margin?: string;
}

/** CSS variables for the on-screen entrance (`fade-rise`). */
export function revealStyle({ delay = 0, y = 28, duration = 0.8 }: RevealOptions): CSSProperties {
  return { "--fade-delay": `${delay}s`, "--fade-y": `${y}px`, "--fade-duration": `${duration}s` } as CSSProperties;
}

export function useReveal(ref: RefObject<HTMLElement | null>, { delay = 0, y = 28, duration = 0.8, margin = "0px 0px -12% 0px" }: RevealOptions) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // on screen: the CSS entrance handles it

    el.style.animation = "none";
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.translate = `0 ${y}px`;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const timing = `${duration}s var(--ease-luxe) ${delay}s`;
        el.style.transition = `opacity ${timing}, translate ${timing}`;
        el.style.opacity = "1";
        el.style.translate = "none";
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, delay, y, duration, margin]);
}
