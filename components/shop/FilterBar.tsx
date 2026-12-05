"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  activeFilterCount,
  FILTER_FACETS,
  optionLabel,
  shopHref,
  SORT_OPTIONS,
  type FacetKey,
  type Option,
  type ShopFilters,
} from "@/lib/catalog";
import { EASE_LUXE } from "@/lib/motion";
import FilterDrawer from "./FilterDrawer";
import { useShopNavigation } from "./ShopNavigation";

type PanelKey = FacetKey | "sort";

interface FilterBarProps {
  filters: ShopFilters;
  count: number;
}

/** Sticky filter + sort bar: dropdown panels on desktop, a drawer trigger on mobile. */
export default function FilterBar({ filters, count }: FilterBarProps) {
  const { navigate } = useShopNavigation();
  const [open, setOpen] = useState<PanelKey | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const active = activeFilterCount(filters);

  // Close panels on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The page stays mounted (hidden) after navigating away: never return to an open panel.
  useLayoutEffect(() => () => setOpen(null), []);

  const choose = (key: PanelKey, value: string | undefined) => {
    setOpen(null);
    navigate(shopHref(filters, { [key]: value }));
  };

  return (
    <div
      ref={barRef}
      className="sticky top-[var(--nav-h)] z-30 mt-8 border-y border-line bg-cream/85 backdrop-blur-md backdrop-saturate-150 md:mt-10"
    >
      <div className="container-luxe flex h-16 items-center justify-between gap-6">
        {/* Mobile trigger */}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`eyebrow flex h-11 items-center gap-3 text-[0.62rem] lg:hidden ${active > 0 ? "text-gold-ink" : "text-charcoal"}`}
        >
          <SlidersHorizontal aria-hidden strokeWidth={1} className="size-4" />
          <span>
            Filter &amp; Sort{active > 0 && <span className="tabular-nums"> ({active})</span>}
          </span>
        </button>

        {/* Desktop facets */}
        <div className="hidden items-center gap-1 lg:flex">
          {FILTER_FACETS.map((facet) => (
            <Dropdown
              key={facet.key}
              label={facet.label}
              value={filters[facet.key]}
              summary={filters[facet.key] ? "(1)" : undefined}
              options={facet.options}
              open={open === facet.key}
              onToggle={() => setOpen((o) => (o === facet.key ? null : facet.key))}
              onChoose={(v) => choose(facet.key, v)}
              allowClear
            />
          ))}
        </div>

        <div className="flex items-center gap-6">
          <p className="text-xs tabular-nums tracking-wide text-muted lg:hidden" aria-live="polite">
            {count} {count === 1 ? "piece" : "pieces"}
          </p>
          <div className="hidden lg:block">
            <Dropdown
              label="Sort"
              value={filters.sort}
              summary={optionLabel("sort", filters.sort)}
              summaryStyle="value"
              active={filters.sort !== "featured"}
              options={SORT_OPTIONS}
              open={open === "sort"}
              onToggle={() => setOpen((o) => (o === "sort" ? null : "sort"))}
              onChoose={(v) => choose("sort", v ?? "featured")}
              align="right"
            />
          </div>
        </div>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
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
  /** "(1)" next to an active facet, or the chosen sort ("value" style: a quieter, sentence-case label). */
  summary: string | undefined;
  summaryStyle?: "count" | "value";
  /** Gold when it narrows or reorders the results (defaults to "has a value"). */
  active?: boolean;
  options: readonly Option[];
  open: boolean;
  onToggle: () => void;
  onChoose: (value: string | undefined) => void;
  allowClear?: boolean;
  align?: "left" | "right";
}

function Dropdown({
  label,
  value,
  summary,
  summaryStyle = "count",
  active = Boolean(value),
  options,
  open,
  onToggle,
  onChoose,
  allowClear,
  align = "left",
}: DropdownProps) {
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
        className={`group/dd eyebrow flex h-11 items-center gap-2 px-4 text-[0.62rem] transition-colors duration-500 ${
          lit ? "text-gold-ink" : "text-charcoal"
        }`}
      >
        <span
          className={`relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-[var(--ease-luxe)] ${
            lit ? "after:scale-x-100" : "after:scale-x-0 group-hover/dd:after:scale-x-100"
          }`}
        >
          {label}
          {summary &&
            (summaryStyle === "count" ? (
              <span className="tabular-nums"> {summary}</span>
            ) : (
              <span className="ml-2 border-l border-line pl-2.5 tracking-[0.18em]">{summary}</span>
            ))}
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
            className={`absolute top-[calc(100%+0.6rem)] z-40 min-w-64 border border-line bg-cream py-2 ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            <ul aria-label={label}>
              {options.map((o) => {
                const selected = o.value === value;
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onChoose(selected && allowClear ? undefined : o.value)}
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
            {allowClear && value && (
              <div className="mt-1 border-t border-line px-5 pt-3 pb-2">
                <button
                  type="button"
                  onClick={() => onChoose(undefined)}
                  className="eyebrow link-underline flex min-h-8 items-center gap-2 text-[0.58rem] text-muted"
                >
                  <X aria-hidden strokeWidth={1.2} className="size-3" /> Clear {label}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
