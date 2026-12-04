import { CATEGORY_OPTIONS } from "@/lib/catalog";

/** Wishlist grid columns and gaps (shared by WishlistView). */
export const GRID_CLASSES =
  "grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 md:gap-x-6 md:gap-y-16 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-20";

/**
 * /shop grid, shared by the live grid and its skeleton: 2 columns on phones,
 * 3 on tablets, 4 from lg. `grid-flow-dense` lets the next card back-fill the
 * hole a full-width editorial banner would otherwise leave on 3 columns.
 */
export const SHOP_GRID =
  "grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 md:gap-x-8 md:gap-y-14 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16";

/** Category tabs under the shop header (live tabs and skeleton). */
export const CATEGORY_TABS = [{ value: undefined, label: "All" }, ...CATEGORY_OPTIONS] as const;
export const TABS_ROW =
  "no-scrollbar flex justify-start gap-7 overflow-x-auto px-5 sm:justify-center sm:gap-10 md:gap-12";
export const TAB_TEXT = "eyebrow whitespace-nowrap text-[0.64rem] tracking-[0.26em]";
