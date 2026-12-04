import { getCategoryName } from "./categories";
import { formatPrice } from "./format";
import { SITE_NAME, SITE_URL } from "./site";
import type { Product } from "./types";

/** "₹4,28,500 · 22K gold with kundan. A temple necklace…", trimmed for search snippets. */
export function productDescription(product: Product, max = 160): string {
  const text = `${formatPrice(product.price)} · ${product.material}. ${product.description}`;
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** schema.org Product + Offer for the product page (rich results). */
export function productJsonLd(product: Product) {
  const url = `${SITE_URL}/product/${product.slug}`;
  const stock = product.stock ?? 1;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    description: product.description,
    sku: product.id,
    url,
    image: product.images.map((i) => `${i.src}?auto=format&fit=crop&w=1200&q=80`),
    brand: { "@type": "Brand", name: SITE_NAME },
    category: getCategoryName(product.category),
    material: product.material,
    offers: {
      "@type": "Offer",
      url,
      price: product.price.toFixed(2),
      priceCurrency: "INR",
      itemCondition: "https://schema.org/NewCondition",
      availability: stock <= 0 ? "https://schema.org/OutOfStock" : stock <= 3 ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    },
  };
}

/** Serialises JSON-LD for a <script> tag, escaping "<" so content can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\u003c");
}
