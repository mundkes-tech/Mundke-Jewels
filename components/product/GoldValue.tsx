import { formatPrice } from "@/lib/format";
import { getGoldQuote, goldContent } from "@/lib/gold";
import type { Product } from "@/lib/types";

const KARAT_LABEL = { k22: "22K", k18: "18K" } as const;

/**
 * "Gold value today" row for the product details list: the gold content
 * (gross weight, less stones) at today's indicative rate for its karat.
 * Renders nothing for platinum and silver, or when no rate is available.
 * Also hidden when the gold alone would come to more than ~92% of the price
 * (the price includes making charges and GST): that means the catalogue price
 * predates the current gold rate, and showing it would only confuse.
 */
export default async function GoldValue({ product }: { product: Product }) {
  const content = goldContent(product);
  if (!content) return null;
  const quote = await getGoldQuote();
  if (!quote) return null;

  const value = Math.round(content.grams * quote.perGram[content.karat]);
  if (value >= product.price * 0.92) {
    console.info(`[gold] ${product.slug}: gold value ${value} ≥ 92% of price ${product.price}; row hidden (reprice the piece?)`);
    return null;
  }
  const grams = content.grams.toFixed(1);

  return (
    <div className="contents">
      <dt className="text-muted">Gold value today</dt>
      <dd className="text-charcoal">
        <span className="tabular-nums">{formatPrice(value)}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">
          Indicative: {grams} g of {KARAT_LABEL[content.karat]} gold{content.netOfStones ? " (excluding stones)" : ""} at{" "}
          <span className="tabular-nums">{formatPrice(quote.perGram[content.karat])}</span>/g. Final price includes making charges and GST.
        </span>
      </dd>
    </div>
  );
}
