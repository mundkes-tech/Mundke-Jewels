import { img } from "./images";
import type { Category, CategorySlug } from "./types";

/*
 * The four categories are brand configuration (names, taglines, editorial
 * imagery), not inventory, so they live in code rather than in MongoDB. That
 * keeps the navbar mega-menu and category tiles in the static shell.
 */
export const categories: Category[] = [
  {
    slug: "necklaces",
    name: "Necklaces",
    tagline: "Heirlooms for the collarbone",
    image: img("1611652022419-a9419f74343d", "A woman wearing a fine diamond choker and pendant with a white shirt"),
  },
  {
    slug: "earrings",
    name: "Earrings",
    tagline: "Light that frames the face",
    image: img("1590166223826-12dee1677420", "A woman with auburn hair wearing a pearl drop earring"),
  },
  {
    slug: "rings",
    name: "Rings",
    tagline: "Promises, cut and set",
    image: img("1631982690223-8aa4be0a2497", "Diamond-set gold rings displayed in a velvet tray"),
  },
  {
    slug: "bangles",
    name: "Bangles",
    tagline: "Stacked, gifted, inherited",
    image: img("1596944924616-7b38e7cfac36", "Hands raised gracefully, wrists adorned with fine gold bangles"),
  },
];

export function getCategoryName(slug: CategorySlug): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

/** Search vocabulary per category, so "pendant" finds necklaces and "kada" finds bangles. */
export const CATEGORY_WORDS: Record<CategorySlug, string> = {
  necklaces: "necklaces necklace pendant chain",
  earrings: "earrings earring hoops studs drops jhumka",
  rings: "rings ring band solitaire",
  bangles: "bangles bangle bracelet kada",
};
