/*
 * A plain-JS mirror of lib/products.ts's `buildShopFilter`, for the filter
 * drawer's "Show N pieces" preview: it runs over the catalogue the page has
 * already fetched (no new MongoDB query, no new network request) so the
 * count updates instantly as the draft changes, before "Apply" ever
 * navigates. Safe to import from a client component (no `server-only`).
 */
import { CATEGORY_WORDS } from "./categories";
import { METAL_OPTIONS, OCCASION_OPTIONS, PRICE_OPTIONS, type ShopFilters } from "./catalog";
import type { CategorySlug, Metal, Occasion } from "./types";

/** Just the fields `buildShopFilter` reads, projected server-side to keep the payload tiny. */
export interface FilterBasis {
  category: CategorySlug;
  metal: Metal;
  occasion: Occasion;
  price: number;
  name: string;
  material: string;
}

function matchesSearch(item: FilterBasis, q: string | undefined): boolean {
  if (!q) return true;
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  return terms.every((term) => {
    const hay = `${item.name} ${item.material} ${item.metal}`.toLowerCase();
    return hay.includes(term) || CATEGORY_WORDS[item.category].includes(term);
  });
}

export function matchesShopFilters(item: FilterBasis, filters: ShopFilters): boolean {
  if (filters.category && item.category !== filters.category) return false;
  if (filters.metal) {
    const metal = METAL_OPTIONS.find((o) => o.value === filters.metal)?.metal;
    if (metal && item.metal !== metal) return false;
  }
  if (filters.occasion) {
    const occasion = OCCASION_OPTIONS.find((o) => o.value === filters.occasion)?.occasion;
    if (occasion && item.occasion !== occasion) return false;
  }
  if (filters.price) {
    const price = PRICE_OPTIONS.find((o) => o.value === filters.price);
    if (price && !(item.price >= price.min && item.price < price.max)) return false;
  }
  return matchesSearch(item, filters.q);
}
