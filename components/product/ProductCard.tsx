import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/lib/types";
import type { ReactNode } from "react";
import WishlistButton from "./WishlistButton";

interface ProductCardProps {
  /** A full Product or the lighter CatalogItem (the wishlist page renders from the client store). */
  product: CatalogItem;
  /** Pass the next/image sizes hint for the grid this card sits in. */
  sizes?: string;
  priority?: boolean;
  /** Extra actions under the price (e.g. "Move to Bag" on the wishlist). */
  actions?: ReactNode;
}

const categoryLabel: Record<CatalogItem["category"], string> = {
  necklaces: "Necklace",
  earrings: "Earrings",
  rings: "Ring",
  bangles: "Bangle",
};

export default function ProductCard({
  product,
  sizes = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 75vw",
  priority = false,
  actions,
}: ProductCardProps) {
  const [primary, secondary] = product.images;
  const href = `/product/${product.slug}`;
  const badge = product.isNew ? "New" : product.isBestseller ? "Bestseller" : null;

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <Link href={href} aria-label={product.name} className="absolute inset-0 block">
          <Image
            src={primary.src}
            alt={primary.alt}
            fill
            sizes={sizes}
            preload={priority}
            placeholder={primary.blurDataURL ? "blur" : "empty"}
            blurDataURL={primary.blurDataURL}
            className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-[1.06] motion-reduce:transition-none"
          />
          <Image
            src={secondary.src}
            alt=""
            aria-hidden
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-luxe)] group-hover:scale-[1.03] group-hover:opacity-100 motion-reduce:transition-none"
          />
        </Link>

        {badge && (
          <span className="eyebrow pointer-events-none absolute left-3 top-3 bg-cream/90 px-2.5 py-2 text-[0.55rem] md:left-4 md:top-4 md:px-3 md:text-[0.6rem] text-charcoal">
            {badge}
          </span>
        )}

        <div className="absolute right-2 top-2 opacity-100 md:right-3 md:top-3 transition-opacity duration-500 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>

        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="eyebrow absolute inset-x-0 bottom-0 hidden translate-y-full bg-cream/92 py-4 text-center text-[0.62rem] text-charcoal backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-y-0 lg:block"
        >
          View the piece
        </Link>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <p className="eyebrow text-[0.6rem] text-muted">{categoryLabel[product.category]}</p>
        <h3 className="font-serif text-lg leading-snug md:text-xl">
          <Link href={href} className="link-underline">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm tracking-wide text-charcoal/80">{formatPrice(product.price)}</p>
        {actions}
      </div>
    </article>
  );
}
