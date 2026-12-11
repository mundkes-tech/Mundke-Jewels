import { Suspense, type ReactNode } from "react";
import { catalogueOrNull } from "@/lib/products";
import type { Product } from "@/lib/types";
import Button from "../ui/Button";
import CatalogueUnavailable from "../ui/CatalogueUnavailable";
import SectionHeading from "../ui/SectionHeading";
import { ProductCardSkeleton } from "../shop/ShopSkeleton";
import BestsellersCarousel from "./BestsellersCarousel";

interface BestsellersStripProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  /** An array, or a promise (database reads stream in while the heading stays in the static shell). */
  products: Product[] | Promise<Product[]>;
  viewAllHref: string;
  /** "New" labels across the whole home page (New Arrivals never shows one, so this budget belongs entirely to this strip). */
  maxLabels?: number;
  className?: string;
}

/** A heading (title left, "View all" right) plus the Bestsellers scroll-snap carousel. */
export default function BestsellersStrip({
  id,
  eyebrow,
  title,
  description,
  products,
  viewAllHref,
  maxLabels = 3,
  className = "",
}: BestsellersStripProps) {
  const titleId = `${id}-title`;

  return (
    <section aria-labelledby={titleId} className={`border-y border-line bg-ivory py-24 md:py-32 ${className}`}>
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

      <Suspense fallback={<StripSkeleton />}>
        <StripItems products={products} titleId={titleId} maxLabels={maxLabels} />
      </Suspense>
    </section>
  );
}

async function StripItems({
  products,
  titleId,
  maxLabels,
}: {
  products: BestsellersStripProps["products"];
  titleId: string;
  maxLabels: number;
}) {
  // A database outage hides only this section's cards, not the whole page.
  const list = await catalogueOrNull(products, "bestsellers strip");
  if (!list) {
    return (
      <div className="container-luxe">
        <CatalogueUnavailable />
      </div>
    );
  }
  // At most maxLabels "New" labels; Bestseller is never shown as a label.
  const labelledIds = new Set(list.filter((p) => p.isNew).slice(0, maxLabels).map((p) => p.id));
  return <BestsellersCarousel products={list} labelledBy={titleId} labelledIds={labelledIds} />;
}

function StripSkeleton() {
  return (
    <div aria-busy aria-label="Loading pieces" className="no-scrollbar container-luxe flex gap-5 overflow-x-auto pb-2">
      {[0, 1, 2].map((i) => (
        <div key={i} className="w-[70%] shrink-0 sm:w-[44%] lg:w-[31%]">
          <ProductCardSkeleton size="large" />
        </div>
      ))}
    </div>
  );
}
