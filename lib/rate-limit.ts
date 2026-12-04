import "server-only";

/*
 * A small sliding-window rate limiter kept in memory.
 *
 * Limitation: on serverless hosting (Vercel) every function instance has its
 * own memory and instances come and go, so this only slows down a burst that
 * lands on one warm instance; it is not a hard global limit. For that, swap the
 * Map for a shared store (Upstash Redis, Vercel KV, or a MongoDB TTL
 * collection) behind the same function signature.
 */

const MAX_KEYS = 5000;

const globalForLimits = globalThis as typeof globalThis & { __rateLimits?: Map<string, number[]> };
const hits = (globalForLimits.__rateLimits ??= new Map<string, number[]>());

/** Records one attempt for `key`; false when more than `limit` happened within `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }

  recent.push(now);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) {
    // Drop the oldest keys (Map keeps insertion order).
    for (const k of [...hits.keys()].slice(0, hits.size - MAX_KEYS)) hits.delete(k);
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}
