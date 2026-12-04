"use client";

import { X } from "lucide-react";
import { FILTER_FACETS, optionLabel, shopHref, type ShopFilters } from "@/lib/catalog";
import { useShopNavigation } from "./ShopNavigation";

/** Removable chips for each active filter (and the search term), plus "Clear all". */
export default function ActiveFilters({ filters }: { filters: ShopFilters }) {
  const { navigate } = useShopNavigation();

  const chips = [
    ...(filters.q ? [{ key: "q", label: `“${filters.q}”`, href: shopHref(filters, { q: undefined }) }] : []),
    ...FILTER_FACETS.filter(({ key }) => filters[key]).map(({ key }) => ({
      key,
      label: optionLabel(key, filters[key])!,
      href: shopHref(filters, { [key]: undefined }),
    })),
  ];

  if (chips.length === 0) return null;

  return (
    <div className="container-luxe flex flex-wrap items-center gap-2 pt-6">
      <span className="eyebrow mr-2 text-[0.58rem] text-muted">Filtered by</span>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => navigate(chip.href)}
          aria-label={`Remove filter ${chip.label}`}
          className="group flex min-h-11 items-center gap-2 border border-line bg-ivory/60 py-1.5 pl-3.5 pr-2.5 text-xs tracking-wide transition-colors duration-500 hover:border-charcoal/40"
        >
          {chip.label}
          <X aria-hidden strokeWidth={1.2} className="size-3.5 text-muted transition-colors group-hover:text-maroon" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => navigate(shopHref({ sort: filters.sort }))}
        className="eyebrow link-underline ml-2 min-h-11 text-[0.58rem] text-maroon"
      >
        Clear all
      </button>
    </div>
  );
}
