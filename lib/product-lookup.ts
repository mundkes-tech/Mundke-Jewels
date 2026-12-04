import "server-only";
import { Product } from "@/models/Product";
import { dbConnect } from "./db";

/*
 * Slug index for proxy.ts (the real-404 check). The proxy runs before every
 * product request, so it must be cheap: the set of slugs is kept in memory
 * and refreshed from MongoDB when it is older than FRESH_MS, or when a slug is
 * missing (a product may have just been added), at most once per RETRY_MS so a
 * flood of bad URLs cannot hammer the database.
 */

const FRESH_MS = 5 * 60_000;
const RETRY_MS = 10_000;

const globalForSlugs = globalThis as typeof globalThis & {
  __productSlugs?: { slugs: Set<string>; loadedAt: number; loading: Promise<void> | null };
};
const index = (globalForSlugs.__productSlugs ??= { slugs: new Set(), loadedAt: 0, loading: null });

async function refresh() {
  index.loading ??= (async () => {
    try {
      await dbConnect();
      const docs = await Product.find({}, { slug: 1, _id: 0 }).lean<{ slug: string }[]>();
      index.slugs = new Set(docs.map((d) => d.slug));
      index.loadedAt = Date.now();
    } finally {
      index.loading = null;
    }
  })();
  await index.loading;
}

/** True or false; throws if the database cannot be reached (the proxy then lets the request through). */
export async function isKnownProductSlug(slug: string): Promise<boolean> {
  const age = Date.now() - index.loadedAt;
  if (age > FRESH_MS || (!index.slugs.has(slug) && age > RETRY_MS)) await refresh();
  return index.slugs.has(slug);
}
