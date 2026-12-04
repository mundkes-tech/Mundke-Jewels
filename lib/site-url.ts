import "server-only";
import { headers } from "next/headers";

/**
 * Absolute origin for Stripe's success and cancel URLs: NEXT_PUBLIC_SITE_URL
 * when set (production: your Vercel domain), otherwise the origin of the
 * current request (handy for localhost and preview deployments).
 */
export async function getSiteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
