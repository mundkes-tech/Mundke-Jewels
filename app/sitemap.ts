import type { MetadataRoute } from "next";
import { unstable_rethrow } from "next/navigation";
import { categories } from "@/lib/categories";
import { getProductSlugs } from "@/lib/products";
import { SITE_URL } from "@/lib/site";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" },
  { path: "/bridal", priority: 0.9, changeFrequency: "weekly" },
  { path: "/custom-design", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/shipping-returns", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
];

/**
 * Static pages, the four category views, and every product from MongoDB.
 * Generated on request (the build never touches the database; the product
 * slugs come from the cached catalogue read). If MongoDB is unreachable the
 * sitemap still lists the static pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  const categoryPages: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/shop?category=${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  let slugs: string[] = [];
  try {
    slugs = await getProductSlugs();
  } catch (error) {
    unstable_rethrow(error);
    console.error("[sitemap] product slugs unavailable:", error instanceof Error ? error.message : error);
  }
  const productPages: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${SITE_URL}/product/${slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...pages, ...categoryPages, ...productPages];
}
