import type { Metadata } from "next";

/*
 * Site-wide constants: identity, contact details (fictional) and SEO helpers.
 * Plain module: safe for server and client.
 */

export const SITE_NAME = "Mundke Jewels";
export const SITE_TAGLINE = "Fine Jewellery Since 1987";
export const SITE_DESCRIPTION =
  "Handcrafted fine jewellery from Pune since 1987. BIS hallmarked gold, IGI certified diamonds, bridal sets, solitaires and heirloom bangles, made by our karigars.";

/** Absolute origin, from NEXT_PUBLIC_SITE_URL (falls back to localhost in development). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(/\/+$/, "");

/**
 * Demo store: search engines are told to stay away unless ALLOW_INDEXING is
 * exactly "true" (robots.txt disallows everything and every page carries
 * noindex). Read at build time for static pages, so redeploy after changing it.
 */
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === "true";

export const CONTACT = {
  boutique: "Mundke Jewels, Laxmi Road",
  street: "14 Laxmi Road, Shaniwar Peth",
  city: "Pune 411030, Maharashtra",
  country: "India",
  phone: "+91 20 2445 0000",
  phoneHref: "tel:+912024450000",
  email: "concierge@mundkejewels.in",
  whatsappHref: "https://wa.me/912024450000",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Laxmi+Road+Shaniwar+Peth+Pune",
  hours: [
    { days: "Tuesday to Sunday", time: "11:00 to 20:30" },
    { days: "Monday", time: "Closed (private appointments only)" },
  ],
} as const;

/**
 * Per-page metadata with matching Open Graph and Twitter fields. (A page's
 * `openGraph` object replaces the root one rather than merging, so every page
 * goes through here to keep site name, locale and type.) The share image is
 * the brand card from app/opengraph-image.tsx unless `image` is given.
 */
const DEFAULT_SHARE_ALT = "Mundke Jewels: fine jewellery handcrafted in Pune since 1987";

export function pageMetadata({
  title,
  description,
  path,
  image,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string; width?: number; height?: number };
  /** Private pages (bag, checkout, account): never indexed, even when ALLOW_INDEXING is "true". */
  noindex?: boolean;
}): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  // A page-level openGraph replaces the root one, including the root's
  // file-based image, so point at the brand card explicitly. (Segments with
  // their own opengraph-image file, like products, still use theirs.)
  const share = image ?? { url: "/opengraph-image", alt: DEFAULT_SHARE_ALT, width: 1200, height: 630 };
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "website",
      images: [share],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: image?.url ?? "/twitter-image", alt: share.alt }],
    },
  };
}
