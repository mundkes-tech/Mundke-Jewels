import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/lib/types";
import QuickViewButton from "./QuickViewButton";
import WishlistButton from "./WishlistButton";

/** Every card's photo sits on the same warm ivory and is tinted the same way. */
const PHOTO =
  "object-cover mix-blend-multiply [filter:saturate(1.05)_sepia(0.06)] transition-[opacity,transform] duration-[700ms,2200ms] ease-[var(--ease-luxe)] motion-reduce:transition-none";

const DEFAULT_SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw";

interface ProductCardProps {
  product: CatalogItem;
  sizes?: string;
  priority?: boolean;
  /** Small gold text label ("New" only, never "Bestseller"). The page/row decides, so it can cap labels per section. */
  label?: string;
  /** "large" for the Bestsellers strip's bigger cards; otherwise the standard grid size. */
  size?: "default" | "large";
  /** Extra controls under the price, e.g. the wishlist's "Move to Bag" / "Remove". */
  actions?: ReactNode;
}

/**
 * The one product card used everywhere: /shop, the home page rows, /bridal,
 * /wishlist and "Complete the look". A 4:5 ivory frame with a thin gold
 * hairline that fades in on hover, a cross-fade to the second photo with a
 * slow zoom, a thin heart (always visible on touch), a "Quick view" bar on
 * desktop that opens the shared modal (QuickViewProvider, mounted once in
 * the root layout), and centred metal / name / price below with a gold rule
 * that grows on hover. Every hover effect is CSS (group-hover); the heart
 * and quick-view bar are the only client islands.
 */
export default function ProductCard({
  product,
  sizes = DEFAULT_SIZES,
  priority = false,
  label,
  size = "default",
  actions,
}: ProductCardProps) {
  const [primary, secondary = primary] = product.images;
  const href = `/product/${product.slug}`;
  const large = size === "large";

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-0 ring-1 ring-inset ring-gold/60 transition-opacity duration-700 group-hover:opacity-100"
        />
        <Link href={href} aria-label={product.name} className="absolute inset-0 block">
          <Image
            src={primary.src}
            alt={primary.alt}
            fill
            sizes={sizes}
            preload={priority}
            loading={priority ? "eager" : undefined}
            placeholder={primary.blurDataURL ? "blur" : "empty"}
            blurDataURL={primary.blurDataURL}
            className={`${PHOTO} can-hover:group-hover:scale-[1.03] can-hover:group-hover:opacity-0`}
          />
          <Image
            src={secondary.src}
            alt=""
            aria-hidden
            fill
            sizes={sizes}
            className={`${PHOTO} opacity-0 can-hover:group-hover:scale-[1.03] can-hover:group-hover:opacity-100`}
          />
        </Link>

        {label && (
          <span className="eyebrow pointer-events-none absolute left-4 top-4 text-[0.56rem] tracking-[0.3em] text-gold-ink md:left-5 md:top-5">
            {label}
          </span>
        )}

        <div className="absolute right-1 top-1 transition-opacity duration-500 md:right-2 md:top-2 can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:group-focus-within:opacity-100">
          <WishlistButton productId={product.id} productName={product.name} variant="bare" />
        </div>

        <QuickViewButton product={product} />
      </div>

      <div className="mt-6 flex flex-col items-center gap-2.5 text-center md:mt-7">
        <p className={`eyebrow tracking-[0.24em] text-muted ${large ? "text-[0.7rem]" : "text-xs"}`}>{product.metal}</p>
        <h3 className={`font-serif leading-snug ${large ? "text-[1.3rem] md:text-[1.5rem]" : "text-[1.1875rem] md:text-[1.25rem]"}`}>
          <Link href={href} className="link-underline [--underline-color:var(--color-gold)]">
            {product.name}
          </Link>
        </h3>
        <span aria-hidden className="h-px w-8 scale-x-0 bg-gold transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:scale-x-100" />
        <p className={`tabular-nums tracking-wide text-charcoal/80 ${large ? "text-[0.95rem]" : "text-[0.85rem]"}`}>{formatPrice(product.price)}</p>
        {actions}
      </div>
    </article>
  );
}
