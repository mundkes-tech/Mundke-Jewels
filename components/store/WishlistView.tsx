"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Link from "next/link";
import { buttonClasses } from "../ui/Button";
import ProductCard from "../product/ProductCard";
import { GRID_CLASSES } from "../shop/grid";
import { EASE_LUXE } from "@/lib/motion";
import type { CatalogItem } from "@/lib/types";
import { useStore } from "./StoreProvider";

const CARD_SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw";

export default function WishlistView() {
  const { ready, wishlist } = useStore();
  const reduce = useReducedMotion();

  if (!ready) {
    return (
      <div aria-busy aria-label="Loading your wishlist" className={`mt-10 md:mt-12 ${GRID_CLASSES}`}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse bg-ivory" />
            <div className="mt-5 h-2.5 w-16 bg-line" />
            <div className="mt-3 h-5 w-3/4 bg-line/80" />
          </div>
        ))}
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
        className="mx-auto flex max-w-lg flex-col items-center py-24 text-center md:py-32"
      >
        <span aria-hidden className="h-px w-12 bg-gold" />
        <p className="mt-10 font-serif text-[2rem] leading-tight md:text-[2.5rem]">
          Nothing saved <em className="text-maroon">yet</em>
        </p>
        <p className="mt-5 max-w-[38ch] leading-relaxed text-muted">
          Tap the heart on any piece to keep it here, ready to revisit, share with family or move to your bag.
        </p>
        <Link href="/shop" className={buttonClasses("primary", "dark", "mt-12")}>
          Explore the Collection
        </Link>
      </motion.div>
    );
  }

  return (
    <>
      <p className="eyebrow mt-8 text-[0.6rem] text-muted md:mt-10" aria-live="polite">
        {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"} saved
      </p>
      <h2 className="sr-only">Saved pieces</h2>
      <ul className={`mt-6 ${GRID_CLASSES}`}>
        <AnimatePresence initial={false} mode="popLayout">
          {wishlist.map((item, i) => (
            <motion.li
              key={item.id}
              layout={!reduce}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              transition={{ duration: reduce ? 0 : 0.55, ease: EASE_LUXE }}
            >
              <ProductCard product={item} sizes={CARD_SIZES} priority={i < 4} actions={<WishlistActions item={item} />} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}

function WishlistActions({ item }: { item: CatalogItem }) {
  const { moveToBag, removeFromWishlist, notify } = useStore();
  const needsSize = Boolean(item.sizes?.length);
  const action = "eyebrow inline-flex min-h-11 items-center text-[0.58rem] tracking-[0.2em] sm:text-[0.6rem]";

  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-5 border-t border-line pt-1">
      {needsSize ? (
        <Link
          href={`/product/${item.slug}`}
          onNavigate={() => notify("Choose your size to add it to your bag")}
          aria-label={`Move ${item.name} to bag: choose a size first`}
          className={`${action} text-maroon`}
        >
          <span className="link-underline [--underline-color:var(--color-gold)]">Move to Bag</span>
        </Link>
      ) : (
        <button type="button" onClick={() => moveToBag(item)} className={`${action} text-maroon`}>
          <span className="link-underline [--underline-color:var(--color-gold)]">Move to Bag</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => removeFromWishlist(item)}
        aria-label={`Remove ${item.name} from wishlist`}
        className={`${action} text-muted`}
      >
        <span className="link-underline [--underline-color:var(--color-gold)]">Remove</span>
      </button>
    </div>
  );
}
