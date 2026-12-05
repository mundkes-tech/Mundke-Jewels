import { revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { sendOrderEmails } from "@/lib/order-emails";
import { markOrderCancelled, markOrderPaid } from "@/lib/orders";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";
import { getStripe } from "@/lib/stripe";

/*
 * Stripe webhook: POST /api/webhooks/stripe
 *
 * Runs on the Node.js runtime (the default; Cache Components does not allow a
 * `runtime` export). The signature is verified against the RAW body, so it is
 * read with request.text() and never parsed first.
 *
 * Handled events (subscribe to these in the Stripe Dashboard):
 *  - checkout.session.completed / checkout.session.async_payment_succeeded → order paid
 *    and stock decremented (one transaction, exactly once; see lib/orders.ts)
 *  - checkout.session.expired → order cancelled
 * Every transition is a conditional update on "pending", so replays are no-ops.
 * An order is only marked paid when it exists, has a userId, and the session's
 * metadata.userId matches it; anything else is logged and acknowledged (200)
 * without changing the order, stock or sending email.
 * Once an order is paid, the customer confirmation and owner notification are
 * sent, each exactly once (claimed on the order; see lib/order-emails.ts).
 * Email never affects the response: failures are logged and Stripe still gets 200.
 * Errors return 500 so Stripe retries; anything unhandled is acknowledged with 200.
 */

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[stripe webhook] STRIPE_WEBHOOK_SECRET is not set");
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature" }, { status: 400 });

  const body = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (error) {
    console.warn("[stripe webhook] signature verification failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        // Re-read the session with this SDK's API version, so fields such as
        // collected_information.shipping_details are where the code expects them
        // whatever version the event payload was rendered in.
        const session = await stripe.checkout.sessions.retrieve(event.data.object.id);
        const result = await markOrderPaid(session);
        // Stock may have changed (here, or a moment ago on the success page, which
        // cannot revalidate during render): the next product read is fresh.
        if (result === "updated" || result === "unchanged") revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
        console.info(`[stripe webhook] ${event.type} ${event.id}: order ${result}`);
        if (result === "updated" || result === "unchanged") await sendOrderEmailsWithin(session.id, EMAIL_BUDGET_MS);
        break;
      }
      case "checkout.session.expired": {
        const result = await markOrderCancelled(event.data.object.id);
        console.info(`[stripe webhook] ${event.type} ${event.id}: order ${result}`);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error(`[stripe webhook] ${event.type} ${event.id} failed:`, error instanceof Error ? error.message : error);
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }

  return Response.json({ received: true });
}

/** Stripe waits about 10 s for a reply; emails get at most this long before we answer anyway. */
const EMAIL_BUDGET_MS = 8000;

/**
 * Sends the order emails, but never holds the webhook response longer than
 * `ms`: if Resend is slow, the sends carry on (their claims are already taken)
 * and Stripe gets its 200. sendOrderEmails never throws.
 */
async function sendOrderEmailsWithin(sessionId: string, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), ms);
  });
  const outcome = await Promise.race([sendOrderEmails(sessionId), timeout]);
  clearTimeout(timer);
  if (outcome === "timeout") console.warn(`[stripe webhook] order emails still sending after ${ms} ms; responding anyway`);
}
