"use client";

import type { CatalogItem } from "@/lib/types";
import { useQuickView } from "./QuickViewProvider";

/**
 * The slim bar that slides up from the bottom of a ProductCard's image on
 * hover (desktop only, via the `can-hover:lg:flex` on its wrapper in
 * ProductCard.tsx): opens the shared QuickView modal instead of navigating.
 */
export default function QuickViewButton({ product }: { product: CatalogItem }) {
  const openQuickView = useQuickView();
  return (
    <button
      type="button"
      onClick={() => openQuickView(product)}
      className="eyebrow absolute inset-x-0 bottom-0 hidden h-12 translate-y-full items-center justify-center bg-cream/90 text-[0.6rem] tracking-[0.32em] text-charcoal backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-y-0 motion-reduce:transition-none can-hover:lg:flex"
    >
      Quick view
    </button>
  );
}
