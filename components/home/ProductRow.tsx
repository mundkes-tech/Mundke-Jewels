import { Suspense, type ReactNode } from "react";
import { catalogueOrNull } from "@/lib/products";
import type { Product } from "@/lib/types";
import Button from "../ui/Button";
import CatalogueUnavailable from "../ui/CatalogueUnavailable";
import FadeIn from "../ui/FadeIn";
import ProductCard from "../product/ProductCard";
import SectionHeading from "../ui/SectionHeading";
import { ProductCardSkeleton } from "../shop/ShopSkeleton";

const ROW_CLASSES =
  "no-scrollbar container-luxe flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible";
const ITEM_CLASSES = "w-[72%] shrink-0 snap-start sm:w-[44%] md:w-auto";

interface ProductRowProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  /** An array, or a promise (database reads stream in while the heading stays in the static shell). */
  products: Product[] | Promise<Product[]>;
  viewAllHref: string;
  className?: string;
}

/** A heading plus four product cards: horizontal snap-scroll on mobile, grid on desktop. */
export default function ProductRow({
  id,
  eyebrow,
  title,
  description,
  products,
  viewAllHref,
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

      <Suspense fallback={<RowSkeleton />}>
        <RowItems products={products} />
      </Suspense>
    </section>
  );
}

async function RowItems({ products }: { products: ProductRowProps["products"] }) {
  // A database outage hides only this row's cards, not the whole page.
  const list = await catalogueOrNull(products, "product row");
  if (!list) return <CatalogueUnavailable />;
  return (
    <ul className={ROW_CLASSES}>
      {list.map((product, i) => (
        <FadeIn as="li" key={product.id} delay={i * 0.1} className={ITEM_CLASSES}>
          <ProductCard product={product} sizes="(min-width: 768px) 23vw, (min-width: 640px) 44vw, 72vw" />
        </FadeIn>
      ))}
    </ul>
  );
}

function RowSkeleton() {
  return (
    <ul aria-busy aria-label="Loading pieces" className={ROW_CLASSES}>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className={ITEM_CLASSES}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
