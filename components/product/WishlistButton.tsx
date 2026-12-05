"use client";

import { Heart } from "lucide-react";
import { useStore } from "../store/StoreProvider";

/**
 * Heart toggle on product cards: gold when saved, with a toast.
 * "panel" sits on a soft cream square (home, bridal, wishlist cards);
 * "bare" is the thin line heart of the shop grid, with no backing.
 */
export default function WishlistButton({
  productId,
  productName,
  variant = "panel",
}: {
  productId: string;
  productName: string;
  variant?: "panel" | "bare";
}) {
  const { wishlistIds, toggleWishlist, getItem } = useStore();
  const saved = wishlistIds.has(productId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      onClick={() => {
        const item = getItem(productId);
        if (item) toggleWishlist(item);
      }}
      className={`group/heart grid size-11 place-items-center text-charcoal transition-colors duration-500 hover:text-gold ${
        variant === "panel" ? "bg-cream/80 backdrop-blur-sm" : "[filter:drop-shadow(0_0_5px_rgb(250_247_242/0.55))]"
      }`}
    >
      <Heart
        aria-hidden
        strokeWidth={variant === "bare" ? 1 : 1.1}
        className={`size-[18px] transition-[transform,color,fill] duration-500 ease-[var(--ease-luxe)] group-active/heart:scale-90 ${
          saved ? "scale-110 fill-gold text-gold-ink" : "fill-transparent"
        }`}
      />
    </button>
  );
}
