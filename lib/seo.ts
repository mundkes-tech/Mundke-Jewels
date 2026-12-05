import { isValidElement, type ReactNode } from "react";
import { getCategoryName } from "./categories";
import { formatPrice } from "./format";
import { CONTACT, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";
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

/** schema.org Organization (a jewellery store) and WebSite with site search, for the home page. */
export function organizationJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "JewelryStore",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      logo: `${SITE_URL}/icon/512`,
      image: `${SITE_URL}/opengraph-image`,
      foundingDate: "1987",
      telephone: CONTACT.phone,
      email: CONTACT.email,
      priceRange: "₹₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress: CONTACT.street,
        addressLocality: "Pune",
        postalCode: "411030",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

/** schema.org BreadcrumbList; the last item may omit `path` (the current page). */
export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.path ? { item: `${SITE_URL}${item.path === "/" ? "" : item.path}` } : {}),
    })),
  };
}

/** Plain text of a React node (for JSON-LD built from JSX content). */
export function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    const text = nodeText(node.props.children);
    // Block elements read as separate sentences.
    return typeof node.type === "string" && /^(p|li|div|tr|h[1-6])$/.test(node.type) ? `${text} ` : text;
  }
  return "";
}

/** schema.org FAQPage from question / answer pairs (answers as JSX). */
export function faqJsonLd(items: { q: string; a: ReactNode }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: nodeText(item.a).replace(/\s+/g, " ").trim() },
    })),
  };
}

/** A backslash, "u003c": the JSON escape for "<", so script content can never contain "</script". */
const LT_ESCAPE = `${String.fromCharCode(92)}u003c`;

/** Serialises JSON-LD for a <script> tag, escaping "<" so content can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, LT_ESCAPE);
}
