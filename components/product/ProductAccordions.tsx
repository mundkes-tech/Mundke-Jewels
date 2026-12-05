import { Suspense } from "react";
import AccordionItem from "../ui/Accordion";
import GoldValue from "./GoldValue";
import { careGuideFor, certificationFor } from "@/lib/product-info";
import type { Product } from "@/lib/types";

/** Native <details> accordions (no JS); one open at a time via the shared name. */
export default function ProductAccordions({ product }: { product: Product }) {
  const details: [string, string][] = [
    ["Material", product.material],
    ["Metal", product.metal],
    ["Purity", product.purity],
    ["Weight", product.weight],
    ["Certification", certificationFor(product)],
    ["Occasion", product.occasion],
    ["Reference", product.id.toUpperCase()],
  ];

  return (
    <div className="border-t border-line">
      <AccordionItem group="product-info" title="Product Details" defaultOpen>
        <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-6 gap-y-3 text-sm">
          {details.map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-muted">{term}</dt>
              <dd className="text-charcoal">{value}</dd>
            </div>
          ))}
          <Suspense fallback={null}>
            <GoldValue product={product} />
          </Suspense>
        </dl>
      </AccordionItem>
      <AccordionItem group="product-info" title="Delivery & Returns">
        <ul className="flex list-none flex-col gap-3 text-sm leading-relaxed text-muted">
          <li>Complimentary, fully insured delivery across India on orders above ₹10,000; dispatched within 3 working days.</li>
          <li>Every piece arrives in our signature maroon box with its hallmark and certificate.</li>
          <li>15-day returns on unworn pieces in their original packaging. Engraved and resized pieces are final sale.</li>
          <li>Lifetime exchange on gold at the prevailing rate, at any Mundke boutique.</li>
        </ul>
      </AccordionItem>
      <AccordionItem group="product-info" title="Care Guide">
        <ul className="flex list-none flex-col gap-3 text-sm leading-relaxed text-muted">
          {careGuideFor(product).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </AccordionItem>
    </div>
  );
}
