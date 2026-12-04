"use client";

import Link from "next/link";
import { shopHref, type ShopFilters } from "@/lib/catalog";
import { CATEGORY_TABS, TAB_TEXT, TABS_ROW } from "./grid";
import { useShopNavigation } from "./ShopNavigation";

/**
 * All / Necklaces / Earrings / Rings / Bangles under the shop header. Each tab
 * is a real link that sets (or clears) the `category` URL param and keeps every
 * other filter, so it always agrees with the Category dropdown and the chips.
 * On phones the row scrolls sideways with no visible scrollbar.
 */
export default function CategoryTabs({ filters }: { filters: ShopFilters }) {
  const { navigate } = useShopNavigation();

  return (
    <nav aria-label="Categories" className="mt-10 md:mt-12">
      <ul className={TABS_ROW}>
        {CATEGORY_TABS.map((tab) => {
          const active = filters.category === tab.value;
          const href = shopHref(filters, { category: tab.value });
          return (
            <li key={tab.label} className="shrink-0">
              <Link
                href={href}
                scroll={false}
                aria-current={active ? "page" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  if (!active) navigate(href);
                }}
                className={`${TAB_TEXT} relative flex min-h-11 min-w-11 items-center justify-center transition-colors duration-500 ease-[var(--ease-luxe)] after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-[var(--ease-luxe)] ${
                  active ? "text-charcoal after:scale-x-100" : "text-muted after:scale-x-0 hover:text-charcoal hover:after:scale-x-100"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
