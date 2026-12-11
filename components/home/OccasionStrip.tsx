import { Suspense } from "react";
import { catalogueOrNull } from "@/lib/products";
import { occasions } from "@/lib/occasions";
import type { Product } from "@/lib/types";
import SectionHeading from "../ui/SectionHeading";
import OccasionLinks from "./OccasionLinks";

/** "Shop by Occasion": a typographic strip, hidden entirely if the database is unreachable or every occasion is empty. */
export default function OccasionStrip({
  products,
  className = "",
}: {
  products: Product[] | Promise<Product[]>;
  className?: string;
}) {
  return (
    <section aria-labelledby="occasion-title" className={`container-luxe pb-28 md:pb-40 ${className}`}>
      <SectionHeading
        eyebrow="Shop by Occasion"
        title={<span id="occasion-title">Dressed for the moment</span>}
        align="center"
        className="mb-14 md:mb-20"
      />
      <Suspense fallback={null}>
        <OccasionItems products={products} />
      </Suspense>
    </section>
  );
}

async function OccasionItems({ products }: { products: Product[] | Promise<Product[]> }) {
  const list = await catalogueOrNull(products, "occasion strip");
  if (!list) return null;
  const visible = occasions.filter((o) => list.some((p) => p.occasion === o.occasion));
  if (visible.length === 0) return null;
  return <OccasionLinks occasions={visible} />;
}
