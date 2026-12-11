"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { METAL_OPTIONS, OCCASION_OPTIONS, PRICE_OPTIONS, type Option, type ShopFilters } from "@/lib/catalog";
import { EASE_LUXE } from "@/lib/motion";
import { matchesShopFilters, type FilterBasis } from "@/lib/match-filters";
import { useIsClient } from "@/lib/use-is-client";
import { useModal } from "@/lib/use-modal";

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: ShopFilters;
  onApply: (next: ShopFilters) => void;
  /** The catalogue, already fetched for the page: lets "Show N pieces" update live with no new query. */
  basis: FilterBasis[];
}

/**
 * The refined right-side filter sheet (same panel at every width: full-bleed
 * on phones, a fixed max width from md): Metal, Occasion and Price only —
 * Category lives in the tabs above and Sort is its own control in the bar,
 * so neither duplicates here. Edits a draft; nothing changes until "Show N
 * pieces" (which also previews the result live, over the already-fetched
 * catalogue). Same focus trap / Escape / scroll-lock as the mini cart.
 */
export default function FilterDrawer({ open, onClose, filters, onApply, basis }: FilterDrawerProps) {
  const reduce = useReducedMotion();
  const isClient = useIsClient();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<ShopFilters>(filters);
  const [prevOpen, setPrevOpen] = useState(open);

  // Re-seed the draft from the live filters each time the drawer opens.
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDraft(filters);
  }

  useModal(open, onClose, panelRef, closeRef);

  if (!isClient) return null;

  const previewCount = basis.filter((item) => matchesShopFilters(item, draft)).length;
  const clearedCount = basis.filter((item) =>
    matchesShopFilters(item, { ...draft, metal: undefined, occasion: undefined, price: undefined }),
  ).length;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.5 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
          >
            <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between border-b border-line px-6">
              <h2 id={titleId} className="eyebrow font-sans text-[0.68rem]">
                Filters
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="-mr-3 grid size-11 place-items-center transition-colors hover:text-gold"
              >
                <X aria-hidden strokeWidth={1} className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-8">
              <PillGroup
                label="Metal"
                options={METAL_OPTIONS}
                value={draft.metal}
                allowClear
                onChange={(v) => setDraft((d) => ({ ...d, metal: v }))}
              />
              <PillGroup
                label="Occasion"
                options={OCCASION_OPTIONS}
                value={draft.occasion}
                allowClear
                onChange={(v) => setDraft((d) => ({ ...d, occasion: v }))}
              />
              <PillGroup
                label="Price"
                options={PRICE_OPTIONS}
                value={draft.price}
                allowClear
                onChange={(v) => setDraft((d) => ({ ...d, price: v }))}
              />
            </div>

            <div className="flex shrink-0 items-center gap-4 border-t border-line px-6 py-5">
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, metal: undefined, occasion: undefined, price: undefined }))}
                className="eyebrow link-underline min-h-11 shrink-0 px-1 text-[0.62rem] text-muted"
              >
                Clear all{clearedCount !== previewCount ? ` (${clearedCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onApply(draft)}
                className="eyebrow h-14 flex-1 bg-maroon text-cream transition-colors duration-700 hover:bg-maroon-deep"
              >
                Show {previewCount} {previewCount === 1 ? "piece" : "pieces"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function PillGroup({
  label,
  options,
  value,
  onChange,
  allowClear,
}: {
  label: string;
  options: readonly Option[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  allowClear?: boolean;
}) {
  return (
    <fieldset className="border-b border-line py-7 last:border-b-0">
      <legend className="eyebrow float-left mb-5 w-full text-[0.6rem] text-gold-ink">{label}</legend>
      <div className="clear-left flex flex-wrap gap-2.5">
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected && allowClear ? undefined : o.value)}
              className={`min-h-11 border px-4 text-sm transition-colors duration-500 ${
                selected
                  ? "border-charcoal bg-charcoal text-cream"
                  : "border-line text-charcoal/80 hover:border-charcoal/50"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
