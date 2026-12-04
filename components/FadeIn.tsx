"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { ReactNode } from "react";
import { DURATION, EASE_LUXE } from "@/lib/motion";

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

/** Slow fade-and-rise when the element scrolls into view. Runs once. */
export default function FadeIn({
  children,
  className,
  delay = 0,
  y = 28,
  duration = DURATION.base,
  as = "div",
}: FadeInProps) {
  const reduce = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: reduce ? 0.01 : duration, delay: reduce ? 0 : delay, ease: EASE_LUXE }}
    >
      {children}
    </Component>
  );
}
