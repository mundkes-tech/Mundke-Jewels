import { editorial, img } from "./images";
import type { Occasion, ProductImage } from "./types";

export interface OccasionEntry {
  /** The /shop?occasion= value (OCCASION_OPTIONS in lib/catalog.ts). */
  value: string;
  label: string;
  occasion: Occasion;
  image: ProductImage;
}

/*
 * The four real occasions from the catalogue (lib/catalog.ts' OCCASION_OPTIONS),
 * each with an editorial photo for the home page's "Shop by Occasion" strip.
 * Brand configuration, not inventory, so it lives in code like lib/categories.ts.
 */
export const occasions: OccasionEntry[] = [
  { value: "bridal", label: "Bridal", occasion: "Bridal", image: editorial.bridal },
  {
    value: "festive",
    label: "Festive",
    occasion: "Festive",
    image: img(
      "1768341395956-fed92f537228",
      "Layered gold and kundan jewellery worn with a red and green festive saree",
    ),
  },
  {
    value: "daily-wear",
    label: "Daily Wear",
    occasion: "Daily Wear",
    image: img("1506630448388-4e683c67ddb0", "Fine gold and silver pendant necklaces hanging together"),
  },
  {
    value: "gifting",
    label: "Gifting",
    occasion: "Gifting",
    image: img("1745507378788-59817a09b61f", "Two rings resting in an open red velvet jewellery box"),
  },
];
