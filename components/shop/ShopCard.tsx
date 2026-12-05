import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CatalogItem } from "@/lib/types";
import WishlistButton from "../product/WishlistButton";

/** Shop grid images: every photo sits on the same warm ivory and is tinted the same way. */
const PHOTO =
  "object-cover mix-blend-multiply [filter:saturate(1.05)_sepia(0.06)] transition-[opacity,transform] duration-[700ms,2200ms] ease-[var(--ease-luxe)] motion-reduce:transition-none";

const SHOP_CARD_SIZES = "(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw";

interface ShopCardProps {
  product: CatalogItem;
  /** Small gold text label ("New"). The page decides, so it can cap labels per page. */
  label?: string;
  priority?: boolean;
}

/**
 * The /shop product card: 4:5 ivory frame, hover cross-fade to the second
 * photo with a slow 1.03 zoom, a thin heart, a "View piece" bar on desktop,
 * and centred metal / name / price below. Server component: every hover
 * effect is CSS (group-hover), the heart is the only client island.
 */
export default function ShopCard({ product, label, priority = false }: ShopCardProps) {
  const [primary, secondary = primary] = product.images;
  const href = `/product/${product.slug}`;

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <Link href={href} aria-label={product.name} className="absolute inset-0 block">
          <Image
            src={primary.src}
            alt={primary.alt}
            fill
            sizes={SHOP_CARD_SIZES}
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
            sizes={SHOP_CARD_SIZES}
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

        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="eyebrow absolute inset-x-0 bottom-0 hidden h-12 translate-y-full items-center justify-center bg-cream/90 text-[0.6rem] tracking-[0.32em] text-charcoal backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-y-0 motion-reduce:transition-none can-hover:lg:flex"
        >
          View piece
        </Link>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2.5 text-center md:mt-7">
        <p className="eyebrow text-[0.56rem] tracking-[0.24em] text-muted">{product.metal}</p>
        <h3 className="font-serif text-[1.0625rem] leading-snug md:text-[1.1875rem]">
          <Link href={href} className="link-underline [--underline-color:var(--color-gold)]">
            {product.name}
          </Link>
        </h3>
        <p className="text-[0.85rem] tabular-nums tracking-wide text-charcoal/80">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}
