"use client";

import { useRef, type ReactNode } from "react";
import { DURATION } from "@/lib/motion";
import { revealStyle, useReveal } from "@/lib/use-reveal";

interface FadeInProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before animating, for gentle staggering. */
  delay?: number;
  /** Distance (px) the element rises from. */
  y?: number;
  duration?: number;
  /** Render as a different element, e.g. "li" or "section". */
  as?: "div" | "li" | "section" | "article" | "span";
}

/**
 * Slow fade-and-rise, once: from the first paint when on screen, as it scrolls
 * into view otherwise (see lib/use-reveal.ts). Reduced motion: no animation.
 */
export default function FadeIn({ children, className = "", delay = 0, y = 28, duration = DURATION.base, as: Tag = "div" }: FadeInProps) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, { delay, y, duration });
  return (
    <Tag ref={ref as never} className={`fade-rise ${className}`} style={revealStyle({ delay, y, duration })}>
      {children}
    </Tag>
  );
}
