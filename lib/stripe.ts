import "server-only";
import Stripe from "stripe";

/*
 * Server-only Stripe client (test mode). Created lazily so that importing this
 * module never needs the secret: `next build` works without STRIPE_SECRET_KEY,
 * and a missing key surfaces as a clear error on first use instead.
 */

let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set. Add it to .env.local (locally) or to Vercel's environment variables.");
  }
  client = new Stripe(key, {
    appInfo: { name: "Mundke Jewels" },
    maxNetworkRetries: 2,
    timeout: 20_000,
  });
  return client;
}

/** Stripe caps a single charge at 99,999,999 of the smallest unit (₹9,99,999.99 for INR). */
export const STRIPE_MAX_AMOUNT_PAISE = 99_999_999;

export type CheckoutSession = Stripe.Checkout.Session;

/** The shape of a Checkout Session id, checked before any lookup. */
export const CHECKOUT_SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

/** Did this account start this Checkout Session? (Checkout stores the account id in its metadata.) */
export const isSessionOwner = (session: CheckoutSession, userId: string) => Boolean(userId) && session.metadata?.userId === userId;
