import { Suspense, type ReactNode } from "react";
import { catalogueOrNull } from "@/lib/products";
import type { Product } from "@/lib/types";
import Button from "../ui/Button";
import CatalogueUnavailable from "../ui/CatalogueUnavailable";
import FadeIn from "../ui/FadeIn";
import ProductCard from "../product/ProductCard";
import SectionHeading from "../ui/SectionHeading";
import { ProductCardSkeleton } from "../shop/ShopSkeleton";

const SCROLL_ROW_CLASSES =
  "no-scrollbar container-luxe flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible";
const SCROLL_ITEM_CLASSES = "w-[72%] shrink-0 snap-start sm:w-[44%] md:w-auto";

/** New Arrivals: an actual wrapping grid (2 cols on phones, 4 on desktop), not a scroller. */
const GRID_ROW_CLASSES = "container-luxe grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-4 md:gap-x-8 md:gap-y-14";

interface ProductRowProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  /** An array, or a promise (database reads stream in while the heading stays in the static shell). */
  products: Product[] | Promise<Product[]>;
  viewAllHref: string;
  /** "grid": a real wrapping grid at every width (New Arrivals). "scroll" (default): horizontal snap-scroll on mobile, grid on desktop ("Complete the look"). */
  layout?: "grid" | "scroll";
  className?: string;
}

/** A heading plus product cards: a wrapping grid, or horizontal snap-scroll on mobile and a grid on desktop. */
export default function ProductRow({
  id,
  eyebrow,
  title,
  description,
  products,
  viewAllHref,
  layout = "scroll",
  className = "",
}: ProductRowProps) {
  const titleId = `${id}-title`;

  return (
    <section aria-labelledby={titleId} className={`py-24 md:py-32 ${className}`}>
      <div className="container-luxe">
        <SectionHeading
          eyebrow={eyebrow}
          title={<span id={titleId}>{title}</span>}
          description={description}
          action={
            <Button href={viewAllHref} variant="text">
              View all
            </Button>
          }
          className="mb-12 md:mb-16"
        />
      </div>

      <Suspense fallback={<RowSkeleton layout={layout} />}>
        <RowItems products={products} layout={layout} />
      </Suspense>
    </section>
  );
}

async function RowItems({ products, layout }: { products: ProductRowProps["products"]; layout: "grid" | "scroll" }) {
  // A database outage hides only this row's cards, not the whole page.
  const list = await catalogueOrNull(products, "product row");
  if (!list) return <CatalogueUnavailable />;
  if (layout === "grid") {
    return (
      <ul className={GRID_ROW_CLASSES}>
        {list.map((product, i) => (
          <FadeIn as="li" key={product.id} delay={i * 0.1}>
            <ProductCard product={product} sizes="(min-width: 768px) 23vw, 44vw" />
          </FadeIn>
        ))}
      </ul>
    );
  }
  return (
    <ul className={SCROLL_ROW_CLASSES}>
      {list.map((product, i) => (
        <FadeIn as="li" key={product.id} delay={i * 0.1} className={SCROLL_ITEM_CLASSES}>
          <ProductCard product={product} sizes="(min-width: 768px) 23vw, (min-width: 640px) 44vw, 72vw" />
        </FadeIn>
      ))}
    </ul>
  );
}

function RowSkeleton({ layout }: { layout: "grid" | "scroll" }) {
  if (layout === "grid") {
    return (
      <ul aria-busy aria-label="Loading pieces" className={GRID_ROW_CLASSES}>
        {[0, 1, 2, 3].map((i) => (
          <li key={i}>
            <ProductCardSkeleton />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul aria-busy aria-label="Loading pieces" className={SCROLL_ROW_CLASSES}>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className={SCROLL_ITEM_CLASSES}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
