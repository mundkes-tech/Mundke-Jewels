import "server-only";
import type { QueryFilter, SortOrder } from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { Product as ProductModel, type ProductDoc } from "@/models/Product";
import { METAL_OPTIONS, OCCASION_OPTIONS, PRICE_OPTIONS, type ShopFilters } from "./catalog";
import { CATEGORY_WORDS, categories, getCategoryName } from "./categories";
import { dbConnect } from "./db";
import type { CatalogItem, Category, CategorySlug, Product } from "./types";

/*
 * The catalogue, backed by MongoDB. Same async functions and return shapes as
 * the original mock module, so no component changed when the data moved.
 *
 * Every read is two steps:
 *  1. `await connection()`: the read happens at request time, never during
 *     `next build`, so the build needs no database (the page's static shell
 *     prerenders and the data streams into its Suspense boundaries).
 *  2. A `"use cache"` query (tag "products", a few minutes): repeat visits and
 *     serverless instances reuse results instead of querying Atlas every time.
 *
 * Checkout never uses these cached reads: lib/actions/checkout.ts re-reads
 * prices and stock straight from the database.
 */

export const PRODUCTS_CACHE_TAG = "products";

/**
 * For product sections on editorial pages: resolves to null (and logs) when the
 * database is unreachable, so the section shows <CatalogueUnavailable /> while
 * the rest of the page stays up. Next's own control-flow errors are rethrown.
 */
export async function catalogueOrNull<T>(read: T | Promise<T>, label: string): Promise<T | null> {
  try {
    return await read;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[catalogue] ${label} unavailable:`, error instanceof Error ? error.message : error);
    return null;
  }
}

type LeanProduct = ProductDoc;

/** Mongo document → the plain, serialisable Product the UI has always received. */
function toProduct(doc: LeanProduct): Product {
  const [primary, alternate] = doc.images.map(({ src, alt, blurDataURL }) => ({
    src,
    alt,
    ...(blurDataURL ? { blurDataURL } : {}),
  }));
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    category: doc.category,
    price: doc.price,
    metal: doc.metal,
    occasion: doc.occasion,
    material: doc.material,
    weight: doc.weight,
    purity: doc.purity,
    description: doc.description,
    images: [primary, alternate],
    isNew: doc.isNewArrival,
    isBestseller: doc.isBestseller,
    stock: doc.stock,
    ...(doc.sizes?.length ? { sizes: [...doc.sizes] } : {}),
    ...(doc.metalOptions?.length ? { metalOptions: [...doc.metalOptions] } : {}),
  };
}

const BY_RANK = { rank: 1 } as const;

async function findProducts(filter: QueryFilter<ProductDoc> = {}, sort: Record<string, SortOrder> = BY_RANK, limit?: number) {
  await dbConnect();
  let query = ProductModel.find(filter).sort(sort);
  if (limit) query = query.limit(limit);
  const docs = await query.lean<LeanProduct[]>();
  return docs.map(toProduct);
}

// ── Cached queries ("use cache": arguments are plain values, results plain objects) ──

async function cachedAll(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_CACHE_TAG);
  return findProducts();
}

async function cachedBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_CACHE_TAG);
  const [product] = await findProducts({ slug: slug.toLowerCase() }, BY_RANK, 1);
  return product ?? null;
}

async function cachedWhere(field: "isNewArrival" | "isBestseller"): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_CACHE_TAG);
  return findProducts({ [field]: true });
}

async function cachedQuery(filters: ShopFilters): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_CACHE_TAG);
  return findProducts(buildShopFilter(filters), SORTS[filters.sort] ?? SORTS.featured);
}

async function cachedRelated(id: string, occasion: Product["occasion"], category: CategorySlug): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_CACHE_TAG);
  return findProducts({ _id: { $ne: id }, $or: [{ occasion }, { category }] });
}

// ── Public accessors (same names and shapes as before) ──

export async function getProducts(): Promise<Product[]> {
  await connection();
  return cachedAll();
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await connection();
  return (await cachedBySlug(slug)) ?? undefined;
}

export async function getProductsByCategory(category: CategorySlug): Promise<Product[]> {
  const all = await getProducts();
  return all.filter((p) => p.category === category);
}

/** Pick one product per category in turn, so a row never shows two of a kind. */
function interleaveByCategory(list: Product[], limit: number): Product[] {
  const queues = categories.map((c) => list.filter((p) => p.category === c.slug));
  const out: Product[] = [];
  while (out.length < limit && queues.some((q) => q.length)) {
    for (const q of queues) {
      const next = q.shift();
      if (next && out.length < limit) out.push(next);
    }
  }
  return out;
}

export async function getNewArrivals(limit = 4): Promise<Product[]> {
  await connection();
  return interleaveByCategory(await cachedWhere("isNewArrival"), limit);
}

export async function getBestsellers(limit = 4): Promise<Product[]> {
  await connection();
  return interleaveByCategory(await cachedWhere("isBestseller"), limit);
}

/** Categories are brand configuration (lib/categories.ts), not database rows. */
export async function getCategories(): Promise<Category[]> {
  return categories;
}

export { getCategoryName };

/**
 * Lightweight catalogue for the client store (cart lines and wishlist cards look
 * prices, names and images up here). Passed to the store as a promise, so it
 * streams without blocking the static shell.
 */
export async function getCatalogSnapshot(): Promise<CatalogItem[]> {
  const all = await getProducts();
  return all.map(({ id, slug, name, category, price, metal, images, isNew, isBestseller, sizes, metalOptions }) => ({
    id,
    slug,
    name,
    category,
    price,
    metal,
    images,
    isNew,
    isBestseller,
    ...(sizes ? { sizes } : {}),
    ...(metalOptions ? { metalOptions } : {}),
  }));
}

/** Every product slug. (proxy.ts uses its own lightweight lookup: lib/product-lookup.ts.) */
export async function getProductSlugs(): Promise<string[]> {
  return (await getProducts()).map((p) => p.slug);
}

// ── /shop: URL filters → one MongoDB find() + sort() ──

const SORTS: Record<ShopFilters["sort"], Record<string, SortOrder>> = {
  // Featured: bestsellers first, then catalogue order.
  featured: { isBestseller: -1, rank: 1 },
  new: { isNewArrival: -1, rank: 1 },
  "price-asc": { price: 1, rank: 1 },
  "price-desc": { price: -1, rank: 1 },
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Same semantics as before: every search term must appear (as a substring, any
 * case) in the name, material or metal, or be one of the category's words
 * ("pendant" → necklaces, "kada" → bangles).
 */
function buildShopFilter(filters: ShopFilters): QueryFilter<ProductDoc> {
  const metal = METAL_OPTIONS.find((o) => o.value === filters.metal)?.metal;
  const occasion = OCCASION_OPTIONS.find((o) => o.value === filters.occasion)?.occasion;
  const price = PRICE_OPTIONS.find((o) => o.value === filters.price);
  const terms = filters.q?.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8) ?? [];

  const filter: QueryFilter<ProductDoc> = {};
  if (filters.category) filter.category = filters.category as CategorySlug;
  if (metal) filter.metal = metal;
  if (occasion) filter.occasion = occasion;
  if (price) {
    filter.price = Number.isFinite(price.max) ? { $gte: price.min, $lt: price.max } : { $gte: price.min };
  }
  if (terms.length) {
    filter.$and = terms.map((term) => {
      const pattern = { $regex: escapeRegex(term), $options: "i" };
      const matchingCategories = (Object.keys(CATEGORY_WORDS) as CategorySlug[]).filter((c) =>
        CATEGORY_WORDS[c].includes(term),
      );
      return {
        $or: [
          { name: pattern },
          { material: pattern },
          { metal: pattern },
          ...(matchingCategories.length ? [{ category: { $in: matchingCategories } }] : []),
        ],
      };
    });
  }
  return filter;
}

/** Filter, search and sort the catalogue for /shop. */
export async function queryProducts(filters: ShopFilters): Promise<Product[]> {
  await connection();
  return cachedQuery(filters);
}

/**
 * "Complete the look": pieces sharing the occasion (other categories first,
 * so the row styles an outfit), topped up with the same category.
 */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  await connection();
  const others = await cachedRelated(product.id, product.occasion, product.category);
  const sameOccasionOtherCategory = others.filter((p) => p.occasion === product.occasion && p.category !== product.category);
  const sameCategory = others.filter((p) => p.category === product.category);
  const sameOccasion = others.filter((p) => p.occasion === product.occasion);
  const seen = new Set<string>();
  return [...sameOccasionOtherCategory, ...sameCategory, ...sameOccasion]
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, limit);
}
