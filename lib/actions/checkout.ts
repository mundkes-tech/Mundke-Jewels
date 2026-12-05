"use server";

import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { currentUser } from "@/auth";
import { nextOrderNumber } from "@/models/Counter";
import { Order, type OrderItemDoc } from "@/models/Order";
import { Product, type ProductDoc } from "@/models/Product";
import { MAX_QUANTITY, lineKey, shippingFor, toPaise } from "../cart";
import { dbConnect } from "../db";
import { getSiteUrl } from "../site-url";
import { STRIPE_MAX_AMOUNT_PAISE, getStripe } from "../stripe";

/*
 * createCheckoutSession: the only path from the bag to Stripe.
 *
 * Accounts only: with no signed-in user it returns AUTH_REQUIRED and creates
 * nothing (no Stripe session, no order). Who is buying comes from the server
 * session alone; the client never sends a user id or an email.
 *
 * The client sends identifiers only. Everything that matters (names, prices,
 * stock, valid sizes and metals, shipping) is re-read from MongoDB here; any
 * other field the client sends, such as a price, is dropped before it is read.
 */

/** What the client may send. Anything else in the payload is ignored. */
interface CheckoutLineInput {
  productId: string;
  size?: string;
  metal?: string;
  quantity: number;
}

interface CheckoutState {
  error: string;
  /** AUTH_REQUIRED: signed out (or the session expired); send the client to sign in. */
  code?: "AUTH_REQUIRED";
}

const MAX_LINES = 25;
const SHORT_TEXT = 80;

const text = (v: unknown) => (typeof v === "string" && v.trim() && v.length <= SHORT_TEXT ? v.trim() : undefined);

/** 1-5, whatever arrives (99 → 5, -3 → 1, "abc" → 1). */
function clampQuantity(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.floor(n)));
}

/** Untrusted payload → clean lines, merged by product + size + metal. */
function sanitize(input: unknown): CheckoutLineInput[] {
  if (!Array.isArray(input)) return [];
  const merged = new Map<string, CheckoutLineInput>();
  for (const raw of input.slice(0, MAX_LINES)) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const productId = text(r.productId);
    if (!productId) continue;
    const line: CheckoutLineInput = { productId, size: text(r.size), metal: text(r.metal), quantity: clampQuantity(r.quantity) };
    const key = lineKey(line);
    const existing = merged.get(key);
    merged.set(key, existing ? { ...existing, quantity: clampQuantity(existing.quantity + line.quantity) } : line);
  }
  return [...merged.values()];
}

const IMAGE_PARAMS = "auto=format&fit=crop&w=800&q=80";

export async function createCheckoutSession(input: unknown): Promise<CheckoutState> {
  // Identity first, before anything is read or created.
  const user = await currentUser();
  if (!user) return { code: "AUTH_REQUIRED", error: "Please sign in to complete your purchase. Your bag is saved." };

  const lines = sanitize(input);
  if (lines.length === 0) return { error: "Your bag is empty. Add a piece to continue." };

  let sessionUrl: string;
  try {
    await dbConnect();
    const ids = [...new Set(lines.map((l) => l.productId))];
    const products = await Product.find({ _id: { $in: ids } }).lean<ProductDoc[]>();
    const byId = new Map(products.map((p) => [String(p._id), p]));

    // Validate every line against the live product before anything is charged.
    const items: OrderItemDoc[] = [];
    const reserved = new Map<string, number>();
    for (const line of lines) {
      const product = byId.get(line.productId);
      if (!product) {
        return { error: "One of the pieces in your bag is no longer available. Please remove it from your bag and try again." };
      }
      const name = product.name;
      if (product.stock <= 0) {
        return { error: `${name} has just found its owner and is out of stock. Please remove it from your bag to continue.` };
      }
      const wanted = (reserved.get(line.productId) ?? 0) + line.quantity;
      if (wanted > product.stock) {
        return { error: `Only ${product.stock} of ${name} ${product.stock === 1 ? "remains" : "remain"}. Please adjust the quantity in your bag.` };
      }
      reserved.set(line.productId, wanted);

      let size: string | undefined;
      if (product.sizes?.length) {
        if (!line.size || !product.sizes.includes(line.size)) {
          return { error: `Please choose a valid size for ${name} on its product page.` };
        }
        size = line.size;
      }

      let metal: string | undefined;
      if (product.metalOptions?.length) {
        if (line.metal && !product.metalOptions.includes(line.metal)) {
          return { error: `Please choose a metal for ${name} on its product page.` };
        }
        metal = line.metal ?? product.metalOptions[0];
      }

      items.push({
        productId: String(product._id),
        slug: product.slug,
        name,
        image: product.images[0]?.src ?? "",
        ...(size ? { size } : {}),
        ...(metal ? { metal } : {}),
        unitPrice: product.price,
        quantity: line.quantity,
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = shippingFor(subtotal);
    const total = subtotal + shipping;
    if (toPaise(total) > STRIPE_MAX_AMOUNT_PAISE) {
      return {
        error:
          "Orders above ₹9,99,999 are arranged personally by our atelier. Please call +91 20 2445 0000 or reduce the quantities in your bag.",
      };
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => {
      const description = [item.size && `Size ${item.size}`, item.metal].filter(Boolean).join(" · ");
      return {
        quantity: item.quantity,
        price_data: {
          currency: "inr",
          unit_amount: toPaise(item.unitPrice),
          product_data: {
            name: item.name,
            ...(description ? { description } : {}),
            ...(item.image.startsWith("https://") ? { images: [`${item.image}?${IMAGE_PARAMS}`] } : {}),
            metadata: { productId: item.productId },
          },
        },
      };
    });
    if (shipping > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "inr",
          unit_amount: toPaise(shipping),
          product_data: { name: "Insured shipping", description: "Fully insured, tracked delivery across India" },
        },
      });
    }

    // The order belongs to the account; Stripe receives the account email (fixed on its page).
    const orderNumber = await nextOrderNumber();
    const siteUrl = await getSiteUrl();
    const stripe = getStripe();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      currency: "inr",
      line_items: lineItems,
      client_reference_id: `${user.id}:${orderNumber}`,
      metadata: { orderNumber, userId: user.id },
      customer_email: user.email,
      payment_intent_data: { metadata: { orderNumber, userId: user.id }, description: `Mundke Jewels order ${orderNumber}` },
      shipping_address_collection: { allowed_countries: ["IN"] },
      phone_number_collection: { enabled: true },
      billing_address_collection: "auto",
      submit_type: "pay",
      // Abandoned checkouts expire (and their pending order is cancelled by the webhook) after 30 minutes.
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
    });

    try {
      await Order.create({
        orderNumber,
        stripeSessionId: session.id,
        status: "pending",
        userId: user.id,
        customer: { name: user.name, email: user.email },
        items,
        subtotal,
        shipping,
        total,
        currency: "inr",
      });
    } catch (error) {
      // Never leave a payable session without its order.
      await stripe.checkout.sessions.expire(session.id).catch(() => {});
      throw error;
    }

    if (!session.url) throw new Error("Stripe returned no Checkout URL");
    sessionUrl = session.url;
  } catch (error) {
    console.error("[checkout] could not create session:", error instanceof Error ? error.message : error);
    return { error: "We couldn't open secure checkout just now. Please try again in a moment." };
  }

  // Outside try/catch: redirect() works by throwing.
  redirect(sessionUrl);
}
