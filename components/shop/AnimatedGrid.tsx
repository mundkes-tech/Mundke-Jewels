"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { ReactNode } from "react";
import { EASE_LUXE } from "@/lib/motion";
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
 * Product grid: cards fade and rise as they scroll into view, row by row with
 * at most 60ms between neighbours, and reflow smoothly (layout animation) when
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
        {items.map((item, i) => {
          const delay = delays[i];
          return (
            <motion.li
              key={item.id}
              className={item.full ? "col-span-full" : itemClassName}
              layout={reduce ? false : "position"}
              initial={{ opacity: 0, y: reduce ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -6% 0px" }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.3 } }}
              transition={{
                duration: reduce ? 0 : 0.6,
                delay: reduce ? 0 : delay,
                ease: EASE_LUXE,
                layout: { duration: reduce ? 0 : 0.7, ease: EASE_LUXE },
              }}
            >
              {item.node}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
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
