"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, ChevronDown, Grid2x2, Grid3x3, LayoutGrid, SlidersHorizontal } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { optionLabel, shopHref, SORT_OPTIONS, type Option, type ShopFilters } from "@/lib/catalog";
import { EASE_LUXE } from "@/lib/motion";
import type { FilterBasis } from "@/lib/match-filters";
import { useShopCols, type ShopCols } from "@/lib/use-shop-cols";
import FilterDrawer from "./FilterDrawer";
import { useShopNavigation } from "./ShopNavigation";

interface FilterBarProps {
  filters: ShopFilters;
  count: number;
  basis: FilterBasis[];
}

/** Metal, Occasion and Price only: Category (the tabs) and Sort (its own control) don't count here. */
function drawerActiveCount(f: ShopFilters): number {
  return [f.metal, f.occasion, f.price].filter(Boolean).length;
}

const COLS: { value: ShopCols; label: string; Icon: typeof Grid2x2 }[] = [
  { value: 2, label: "2 columns", Icon: Grid2x2 },
  { value: 3, label: "3 columns", Icon: Grid3x3 },
  { value: 4, label: "4 columns", Icon: LayoutGrid },
];

/**
 * Slim 56px sticky bar under the navbar, cream blur with a thin gold
 * hairline: a "Filter" button (badge = active facet count) opening the
 * right-side drawer, a Sort dropdown, and the column layout switcher
 * (desktop only — the grid is always 2-up on phones and tablets regardless).
 */
export default function FilterBar({ filters, count, basis }: FilterBarProps) {
  const { navigate } = useShopNavigation();
  const [sortOpen, setSortOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cols, setCols] = useShopCols();
  const barRef = useRef<HTMLDivElement>(null);
  const active = drawerActiveCount(filters);

  // Close the sort panel on outside click / Escape.
  useEffect(() => {
    if (!sortOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setSortOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSortOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [sortOpen]);

  // The page stays mounted (hidden) after navigating away: never return to an open panel.
  useLayoutEffect(() => () => setSortOpen(false), []);

  return (
    <div
      ref={barRef}
      className="sticky top-[var(--nav-h)] z-30 mt-7 border-y border-line bg-cream/85 backdrop-blur-md backdrop-saturate-150 md:mt-8"
    >
      <div className="container-luxe flex h-14 items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`eyebrow flex h-11 items-center gap-3 text-[0.62rem] ${active > 0 ? "text-gold-ink" : "text-charcoal"}`}
        >
          <SlidersHorizontal aria-hidden strokeWidth={1} className="size-4" />
          <span>
            Filter{active > 0 && <span className="tabular-nums"> ({active})</span>}
          </span>
        </button>

        <div className="flex items-center gap-5 md:gap-7">
          <p className="text-xs tabular-nums tracking-wide text-muted lg:hidden" aria-live="polite">
            {count} {count === 1 ? "piece" : "pieces"}
          </p>

          <Dropdown
            label="Sort"
            value={filters.sort}
            summary={optionLabel("sort", filters.sort)}
            active={filters.sort !== "featured"}
            options={SORT_OPTIONS}
            open={sortOpen}
            onToggle={() => setSortOpen((o) => !o)}
            onChoose={(v) => {
              setSortOpen(false);
              navigate(shopHref(filters, { sort: (v as ShopFilters["sort"]) ?? "featured" }));
            }}
          />

          <div role="group" aria-label="Pieces per row" className="hidden items-center gap-1 border-l border-line pl-5 md:flex">
            {COLS.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={cols === value}
                aria-label={label}
                onClick={() => setCols(value)}
                className={`grid size-9 place-items-center transition-colors ${
                  cols === value ? "text-gold-ink" : "text-charcoal/50 hover:text-charcoal"
                }`}
              >
                <Icon aria-hidden strokeWidth={1.3} className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        basis={basis}
        onApply={(next) => {
          setDrawerOpen(false);
          navigate(shopHref(next));
        }}
      />
    </div>
  );
}

interface DropdownProps {
  label: string;
  value: string | undefined;
  summary: string | undefined;
  active?: boolean;
  options: readonly Option[];
  open: boolean;
  onToggle: () => void;
  onChoose: (value: string | undefined) => void;
}

function Dropdown({ label, value, summary, active = Boolean(value), options, open, onToggle, onChoose }: DropdownProps) {
  const reduce = useReducedMotion();
  const panelId = useId();
  const lit = open || active;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`group/dd eyebrow flex h-11 items-center gap-2 text-[0.62rem] transition-colors duration-500 ${
          lit ? "text-gold-ink" : "text-charcoal"
        }`}
      >
        <span
          className={`relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-[var(--ease-luxe)] ${
            lit ? "after:scale-x-100" : "after:scale-x-0 group-hover/dd:after:scale-x-100"
          }`}
        >
          {label}
          {summary && <span className="ml-2 border-l border-line pl-2.5 tracking-[0.18em]">{summary}</span>}
        </span>
        <ChevronDown
          aria-hidden
          strokeWidth={1.1}
          className={`size-3.5 transition-transform duration-500 ease-[var(--ease-luxe)] ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -4 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
            className="absolute right-0 top-[calc(100%+0.6rem)] z-40 min-w-56 border border-line bg-cream py-2"
          >
            <ul aria-label={label}>
              {options.map((o) => {
                const selected = o.value === value;
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onChoose(o.value)}
                      className={`flex w-full items-center justify-between gap-6 px-5 py-3 text-left text-sm transition-colors duration-300 hover:bg-ivory ${
                        selected ? "text-charcoal" : "text-charcoal/75"
                      }`}
                    >
                      {o.label}
                      <Check
                        aria-hidden
                        strokeWidth={1.3}
                        className={`size-4 text-gold-ink transition-opacity ${selected ? "opacity-100" : "opacity-0"}`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
