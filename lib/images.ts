import { blurMap } from "./blur-map";
import type { ProductImage } from "./types";

/** Build an Unsplash source URL. Width, quality and format are added by lib/image-loader.ts. */
export function unsplash(id: string): string {
  return `https://images.unsplash.com/photo-${id}`;
}

/** Create a ProductImage (src + alt + blur placeholder) from an Unsplash id. */
export function img(id: string, alt: string): ProductImage {
  return { src: unsplash(id), alt, blurDataURL: blurMap[id] ?? FALLBACK_BLUR };
}

/** Warm cream placeholder when an id has no generated preview. */
export const FALLBACK_BLUR =
  "data:image/svg+xml;base64," +
  // 1x1 SVG filled with ivory
  "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxIDEiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNmM2VlZTUiLz48L3N2Zz4=";

/** Editorial (non-product) imagery used on the home page. The hero is local: see lib/hero-image.ts. */
export const editorial = {
  bridal: img(
    "1610173827043-9db50e0d8ef9",
    "A bride in a red lehenga wearing a kundan choker, maang tikka and nath",
  ),
  instagram: [
    img("1617627143750-d86bc21e42bb", "A woman in a silk saree wearing a gold temple choker and bangles"),
    img("1626784215021-2e39ccf971cd", "Floral diamond stud earrings set in yellow gold"),
    img("1601821765780-754fa98637c1", "Layered fine gold necklaces worn with a white shirt"),
    img("1620656798579-1984d9e87df7", "A woman wearing a gold pendant and cocktail ring"),
    img("1635767798638-3e25273a8236", "Layered gold chains with a coin pendant"),
    img("1611085583191-a3b181a88401", "A delicate gold pendant necklace worn with an open white shirt"),
  ],
} as const;
