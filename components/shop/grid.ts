import { CATEGORY_OPTIONS } from "@/lib/catalog";
import type { ShopCols } from "@/lib/use-shop-cols";

/** Wishlist grid columns and gaps (shared by WishlistView). */
export const GRID_CLASSES =
  "grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 md:gap-x-6 md:gap-y-16 xl:grid-cols-4 xl:gap-x-8 xl:gap-y-20";

/**
 * /shop grid, shared by the live grid and its skeleton: always 2 columns on
 * phones and tablets (the layout switcher only changes the desktop column
 * count), `lg:` varies by the saved column preference (default 3, with wider
 * 48/64px gaps for the larger images that favours). `grid-flow-dense` lets
 * the next card back-fill the hole a full-width editorial banner would
 * otherwise leave.
 */
const SHOP_GRID_BASE = "grid grid-flow-row-dense grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:gap-x-8 md:gap-y-14";
export const SHOP_GRID_BY_COLS: Record<ShopCols, string> = {
  2: `${SHOP_GRID_BASE} lg:grid-cols-2 lg:gap-x-14 lg:gap-y-20`,
  3: `${SHOP_GRID_BASE} lg:grid-cols-3 lg:gap-x-12 lg:gap-y-16`,
  4: `${SHOP_GRID_BASE} lg:grid-cols-4 lg:gap-x-10 lg:gap-y-14`,
};
/** The skeleton always renders the default column count (it never knows the saved preference). */
export const SHOP_GRID = SHOP_GRID_BY_COLS[3];

/** Category tabs directly under the new image-led header (live tabs and skeleton). */
export const CATEGORY_TABS = [{ value: undefined, label: "All" }, ...CATEGORY_OPTIONS] as const;
export const TABS_ROW =
  "no-scrollbar flex justify-start gap-7 overflow-x-auto px-5 sm:justify-center sm:gap-10 md:gap-12";
export const TAB_TEXT = "eyebrow whitespace-nowrap text-[0.64rem] tracking-[0.26em]";
