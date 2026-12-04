import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { GoldRate, type GoldRateDoc } from "@/models/GoldRate";
import { dbConnect } from "./db";

/*
 * Indicative gold prices for the announcement bar and product pages.
 *
 * Provider: GoldAPI.io by default (XAU in INR, https://www.goldapi.io), or
 * MetalpriceAPI (GOLD_API_PROVIDER=metalpriceapi). Key: GOLD_API_KEY.
 *
 * Request budget (free tiers allow on the order of 100–500 calls a month):
 *  1. MongoDB keeps the last good rate (models/GoldRate.ts). It is shared by
 *     every server instance and by dev and production, so the API is called
 *     only when that rate is older than REFRESH_MINUTES (60 by default; set
 *     GOLD_REFRESH_MINUTES to stretch it), i.e. at most 24 calls a day.
 *  2. After a failure, the next attempt waits RETRY_MINUTES (no hammering a
 *     broken key), and the last good rate keeps being shown.
 *  3. "use cache" in front of all that, so most requests touch neither.
 *
 * Never throws: with no key, a failing API or no database, it returns the last
 * good rate, or null (the UI then hides the gold price). Nothing breaks.
 */

export const GOLD_CACHE_TAG = "gold";
const TROY_OUNCE_GRAMS = 31.1034768;
const RETRY_MINUTES = 10;
const DOC_ID = "latest";

function refreshMinutes(): number {
  const n = Number(process.env.GOLD_REFRESH_MINUTES);
  return Number.isFinite(n) && n >= 15 ? n : 60;
}

export interface GoldQuote {
  /** Whole rupees per gram. */
  perGram: { k24: number; k22: number; k18: number };
  /** Whole rupees per 10 grams (the way Indian jewellers quote). */
  per10g: { k24: number; k22: number; k18: number };
  /** ISO time the provider quoted the price. */
  quotedAt: string;
  provider: string;
  /** True when this is an older rate shown because a refresh failed. */
  stale: boolean;
}

/** Karat → fineness: 22K is 22/24 = 91.6% (hallmark 916), 18K is 75% (750). */
export const FINENESS = { k24: 1, k22: 22 / 24, k18: 18 / 24 } as const;

export function quoteFrom(inrPerGram24k: number, quotedAt: Date, provider: string, stale = false): GoldQuote {
  const g = (f: number) => Math.round(inrPerGram24k * f);
  const g10 = (f: number) => Math.round(inrPerGram24k * f * 10);
  return {
    perGram: { k24: g(FINENESS.k24), k22: g(FINENESS.k22), k18: g(FINENESS.k18) },
    per10g: { k24: g10(FINENESS.k24), k22: g10(FINENESS.k22), k18: g10(FINENESS.k18) },
    quotedAt: quotedAt.toISOString(),
    provider,
    stale,
  };
}

// ── Providers: each returns INR per gram of 24K gold ─────────────────────────

type Fetched = { inrPerGram24k: number; quotedAt: Date; provider: string };

async function getJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(6000) });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const reason = typeof body.error === "string" ? body.error : typeof body.message === "string" ? body.message : res.statusText;
    throw new Error(`HTTP ${res.status}: ${reason}`);
  }
  return body;
}

const PROVIDERS: Record<string, (key: string) => Promise<Fetched>> = {
  /** GoldAPI.io: GET /api/XAU/INR → price (INR per troy ounce), price_gram_24k, timestamp (s). */
  async goldapi(key) {
    const data = await getJson("https://www.goldapi.io/api/XAU/INR", { headers: { "x-access-token": key, accept: "application/json" } });
    const perGram = Number(data.price_gram_24k) || Number(data.price) / TROY_OUNCE_GRAMS;
    const ts = Number(data.timestamp);
    return { inrPerGram24k: perGram, quotedAt: ts ? new Date(ts * 1000) : new Date(), provider: "GoldAPI.io" };
  },
  /** MetalpriceAPI: GET /v1/latest?base=INR&currencies=XAU → rates.XAU (ounces per rupee). */
  async metalpriceapi(key) {
    const data = await getJson(`https://api.metalpriceapi.com/v1/latest?api_key=${encodeURIComponent(key)}&base=INR&currencies=XAU`);
    if (data.success === false) throw new Error(JSON.stringify(data.error ?? "request failed").slice(0, 200));
    const rates = (data.rates ?? {}) as Record<string, number>;
    const inrPerOunce = Number(rates.INRXAU) || 1 / Number(rates.XAU);
    const ts = Number(data.timestamp);
    return { inrPerGram24k: inrPerOunce / TROY_OUNCE_GRAMS, quotedAt: ts ? new Date(ts * 1000) : new Date(), provider: "MetalpriceAPI" };
  },
};

function plausible(inrPerGram: number): boolean {
  // Guards against unit mix-ups (per ounce vs per gram, USD vs INR).
  return Number.isFinite(inrPerGram) && inrPerGram > 1_000 && inrPerGram < 1_000_000;
}

// ── The cached read ───────────────────────────────────────────────────────────

async function loadQuote(): Promise<GoldQuote | null> {
  "use cache";
  cacheTag(GOLD_CACHE_TAG);

  const now = Date.now();
  let stored: GoldRateDoc | null = null;
  let dbOk = true;
  try {
    await dbConnect();
    stored = await GoldRate.findById(DOC_ID).lean<GoldRateDoc>();
  } catch (error) {
    dbOk = false;
    console.info("[gold] last rate unavailable (database):", error instanceof Error ? error.message : error);
  }

  const fresh = stored && now - stored.fetchedAt.getTime() < refreshMinutes() * 60_000;
  const recentlyTried = stored?.lastAttemptAt && now - stored.lastAttemptAt.getTime() < RETRY_MINUTES * 60_000;
  const key = process.env.GOLD_API_KEY?.trim();
  const providerName = (process.env.GOLD_API_PROVIDER?.trim().toLowerCase() || "goldapi") as keyof typeof PROVIDERS;
  const provider = PROVIDERS[providerName] ?? PROVIDERS.goldapi;

  const fromStored = (stale: boolean) => (stored ? quoteFrom(stored.inrPerGram24k, stored.quotedAt, stored.provider, stale) : null);

  if (fresh) {
    // Re-check when the stored rate turns stale (never longer than the refresh interval).
    const ageSeconds = Math.round((now - stored!.fetchedAt.getTime()) / 1000);
    cacheLife({ stale: 60, revalidate: Math.max(60, refreshMinutes() * 60 - ageSeconds), expire: 86_400 });
    return fromStored(false);
  }

  if (!key || (recentlyTried && !fresh && dbOk && stored?.lastError)) {
    if (!key) console.info("[gold] GOLD_API_KEY is not set: showing the last stored rate, if any");
    cacheLife({ stale: 60, revalidate: RETRY_MINUTES * 60, expire: 86_400 });
    return fromStored(true);
  }

  try {
    const got = await provider(key);
    if (!plausible(got.inrPerGram24k)) throw new Error(`implausible rate ${got.inrPerGram24k} INR/g`);
    if (dbOk) {
      await GoldRate.updateOne(
        { _id: DOC_ID },
        { $set: { inrPerGram24k: got.inrPerGram24k, provider: got.provider, quotedAt: got.quotedAt, fetchedAt: new Date(), lastAttemptAt: new Date() }, $unset: { lastError: 1 } },
        { upsert: true },
      ).catch((error) => console.info("[gold] could not store the rate:", error instanceof Error ? error.message : error));
    }
    console.info(`[gold] refreshed from ${got.provider}`);
    cacheLife({ stale: 60, revalidate: refreshMinutes() * 60, expire: 86_400 });
    return quoteFrom(got.inrPerGram24k, got.quotedAt, got.provider);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.info(`[gold] ${providerName} failed: ${message.slice(0, 160)}`);
    if (dbOk && stored) {
      await GoldRate.updateOne({ _id: DOC_ID }, { $set: { lastAttemptAt: new Date(), lastError: message.slice(0, 300) } }).catch(() => {});
    }
    cacheLife({ stale: 60, revalidate: RETRY_MINUTES * 60, expire: 86_400 });
    return fromStored(true);
  }
}

/**
 * Today's indicative gold rate, or null when none is available. Request-time
 * only (the build never calls the API); cached as described above.
 */
export async function getGoldQuote(): Promise<GoldQuote | null> {
  await connection();
  try {
    return await loadQuote();
  } catch (error) {
    unstable_rethrow(error);
    console.info("[gold] unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}

/**
 * Indicative value of the gold in a piece: grams of gold (gross weight, less
 * 0.2 g per carat of stones) × the rate for its karat. Null for non-gold
 * pieces or when the weight cannot be read.
 */
export function goldContent(product: { metal: string; weight: string; purity: string }): { grams: number; karat: "k22" | "k18"; netOfStones: boolean } | null {
  const karat = /\b22K\b/i.test(product.purity) ? "k22" : /\b18K\b/i.test(product.purity) ? "k18" : null;
  const isGold = product.metal.startsWith("Gold") || product.metal === "Diamond";
  if (!karat || !isGold) return null;
  const grams = Number(/([\d.]+)\s*g\b/i.exec(product.weight)?.[1]);
  if (!Number.isFinite(grams) || grams <= 0) return null;
  const carats = Number(/([\d.]+)\s*ct\b/i.exec(product.weight)?.[1]) || 0;
  return { grams: Math.max(0, grams - carats * 0.2), karat, netOfStones: carats > 0 };
}
