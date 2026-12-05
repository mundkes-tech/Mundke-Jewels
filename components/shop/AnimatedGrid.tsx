"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCallback, useRef, type ReactNode, type Ref } from "react";
import { EASE_LUXE } from "@/lib/motion";
import { revealStyle, useReveal } from "@/lib/use-reveal";
import { GRID_CLASSES } from "./grid";

interface AnimatedGridProps {
  /** Server-rendered cards, keyed by product id. `full` spans every column (editorial banner). */
  items: { id: string; node: ReactNode; full?: boolean }[];
  /** Override the grid layout (e.g. the shop grid or the centred Bridal Edit). */
  className?: string;
  itemClassName?: string;
  /**
   * When this changes (e.g. the shop's filters), the whole grid is re-mounted,
   * so the staggered entrance plays again instead of a reflow.
   */
  resetKey?: string;
  /** Columns at the widest layout: the stagger runs left to right along each row. */
  columns?: number;
}

/**
 * Product grid: cards fade and rise (from the first paint when on screen, as
 * they scroll into view otherwise: lib/use-reveal.ts), row by row with at most
 * 60ms between neighbours, and reflow smoothly (framer layout animation) when
 * items are added or removed without a reset.
 */
export default function AnimatedGrid({
  items,
  className = GRID_CLASSES,
  itemClassName,
  resetKey,
  columns = 4,
}: AnimatedGridProps) {
  const reduce = useReducedMotion();
  const delays = staggerDelays(items, columns);

  return (
    <ul key={resetKey} className={className}>
      <AnimatePresence mode="popLayout">
        {items.map((item, i) => (
          <GridItem key={item.id} className={item.full ? "col-span-full" : itemClassName} delay={delays[i]} reduce={reduce}>
            {item.node}
          </GridItem>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/** One card. Accepts AnimatePresence's ref (popLayout measures exiting items) and merges it with its own. */
function GridItem({
  children,
  className,
  delay,
  reduce,
  ref: presenceRef,
}: {
  children: ReactNode;
  className?: string;
  delay: number;
  reduce: boolean;
  ref?: Ref<HTMLLIElement>;
}) {
  const ref = useRef<HTMLLIElement>(null);
  useReveal(ref, { delay, y: 24, duration: 0.6, margin: "0px 0px -6% 0px" });
  const setRef = useCallback(
    (node: HTMLLIElement | null) => {
      ref.current = node;
      if (typeof presenceRef === "function") presenceRef(node);
      else if (presenceRef) presenceRef.current = node;
    },
    [presenceRef],
  );
  return (
    <motion.li
      ref={setRef}
      className={`fade-rise ${className ?? ""}`}
      style={revealStyle({ delay, y: 24, duration: 0.6 })}
      layout={reduce ? false : "position"}
      initial={false}
      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.3 } }}
      transition={{ layout: { duration: reduce ? 0 : 0.7, ease: EASE_LUXE } }}
    >
      {children}
    </motion.li>
  );
}

/** 0, 60, 120, 180ms along each row; a full-width item starts the count again. */
function staggerDelays(items: AnimatedGridProps["items"], columns: number): number[] {
  let col = 0;
  return items.map((item) => {
    if (item.full) {
      col = 0;
      return 0;
    }
    return (col++ % columns) * 0.06;
  });
}
