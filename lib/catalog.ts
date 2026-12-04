/*
 * Shop filter vocabulary, shared by server (query parsing, filtering) and
 * client (filter bar, drawer). URL values are short slugs so links stay
 * readable and shareable: /shop?category=rings&metal=gold-22k&sort=price-asc
 */
import type { CategorySlug, Metal, Occasion } from "./types";

export interface Option<V extends string = string> {
  value: V;
  label: string;
}

export const CATEGORY_OPTIONS: Option<CategorySlug>[] = [
  { value: "necklaces", label: "Necklaces" },
  { value: "earrings", label: "Earrings" },
  { value: "rings", label: "Rings" },
  { value: "bangles", label: "Bangles" },
];

export const METAL_OPTIONS: (Option & { metal: Metal })[] = [
  { value: "gold-22k", label: "Gold 22K", metal: "Gold 22K" },
  { value: "gold-18k", label: "Gold 18K", metal: "Gold 18K" },
  { value: "diamond", label: "Diamond", metal: "Diamond" },
  { value: "platinum", label: "Platinum", metal: "Platinum" },
  { value: "silver", label: "Silver", metal: "Silver" },
];

export const OCCASION_OPTIONS: (Option & { occasion: Occasion })[] = [
  { value: "bridal", label: "Bridal", occasion: "Bridal" },
  { value: "festive", label: "Festive", occasion: "Festive" },
  { value: "daily-wear", label: "Daily Wear", occasion: "Daily Wear" },
  { value: "gifting", label: "Gifting", occasion: "Gifting" },
];

export const PRICE_OPTIONS: (Option & { min: number; max: number })[] = [
  { value: "under-25k", label: "Under ₹25,000", min: 0, max: 25000 },
  { value: "25k-1l", label: "₹25,000 – ₹1,00,000", min: 25000, max: 100000 },
  { value: "1l-3l", label: "₹1,00,000 – ₹3,00,000", min: 100000, max: 300000 },
  { value: "above-3l", label: "Above ₹3,00,000", min: 300000, max: Number.POSITIVE_INFINITY },
];

export type SortValue = "featured" | "new" | "price-asc" | "price-desc";

export const SORT_OPTIONS: Option<SortValue>[] = [
  { value: "featured", label: "Featured" },
  { value: "new", label: "New Arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

/** Facets that filter the product list (sort is separate). */
export const FILTER_FACETS = [
  { key: "category", label: "Category", options: CATEGORY_OPTIONS },
  { key: "metal", label: "Metal", options: METAL_OPTIONS },
  { key: "occasion", label: "Occasion", options: OCCASION_OPTIONS },
  { key: "price", label: "Price", options: PRICE_OPTIONS },
] as const;

export type FacetKey = (typeof FILTER_FACETS)[number]["key"];

export interface ShopFilters {
  category?: string;
  metal?: string;
  occasion?: string;
  price?: string;
  sort: SortValue;
  q?: string;
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const valid = (v: string | undefined, options: readonly Option[]) =>
  v && options.some((o) => o.value === v) ? v : undefined;

/** Parse and validate URL search params; unknown values are dropped. */
export function parseShopFilters(params: RawParams): ShopFilters {
  return {
    category: valid(first(params.category), CATEGORY_OPTIONS),
    metal: valid(first(params.metal), METAL_OPTIONS),
    occasion: valid(first(params.occasion), OCCASION_OPTIONS),
    price: valid(first(params.price), PRICE_OPTIONS),
    sort: (valid(first(params.sort), SORT_OPTIONS) as SortValue | undefined) ?? "featured",
    q: first(params.q)?.slice(0, 80),
  };
}

/** Build a /shop URL from filters, with an optional patch (undefined removes a key). */
export function shopHref(filters: ShopFilters, patch: Partial<ShopFilters> = {}): string {
  const next = { ...filters, ...patch };
  const qs = new URLSearchParams();
  if (next.q) qs.set("q", next.q);
  for (const { key } of FILTER_FACETS) {
    const v = next[key];
    if (v) qs.set(key, v);
  }
  if (next.sort && next.sort !== "featured") qs.set("sort", next.sort);
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

export function optionLabel(key: FacetKey | "sort", value: string | undefined): string | undefined {
  if (!value) return undefined;
  const options: readonly Option[] =
    key === "sort" ? SORT_OPTIONS : FILTER_FACETS.find((f) => f.key === key)!.options;
  return options.find((o) => o.value === value)?.label;
}

export function activeFilterCount(f: ShopFilters): number {
  return FILTER_FACETS.filter(({ key }) => f[key]).length + (f.q ? 1 : 0);
}
