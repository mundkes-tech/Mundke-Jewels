import "server-only";
import { Order, type OrderDoc } from "@/models/Order";
import { Product } from "@/models/Product";
import { toPaise } from "./cart";
import { dbConnect } from "./db";
import type { CheckoutSession } from "./stripe";

/*
 * Order status transitions, shared by the Stripe webhook and the success page.
 * Each one is conditional on `status: "pending"`, so it is
 * idempotent: replaying the same Stripe event (or the webhook and the success
 * page both reconciling the same session) matches nothing the second time and
 * changes nothing.
 */

type PaidResult = "updated" | "unchanged" | "not-paid" | "not-found" | "not-owned";

/**
 * pending → paid, saving the customer, shipping address and amount Stripe
 * charged, and taking the purchased quantities out of stock. Both happen in
 * one MongoDB transaction: stock moves exactly once per order (a replayed
 * event finds the order already paid and changes nothing), and never below 0.
 *
 * Ownership: the order must exist, belong to an account (`userId`), and that
 * account must match the `userId` checkout put in the session's metadata.
 * Otherwise nothing changes and the result is "not-owned" (legacy guest orders
 * included). The update itself is also filtered on that userId.
 */
export async function markOrderPaid(session: CheckoutSession): Promise<PaidResult> {
  if (session.payment_status !== "paid") return "not-paid";
  const conn = await dbConnect();

  const existing = await Order.findOne({ stripeSessionId: session.id }, { userId: 1, orderNumber: 1 }).lean<Pick<OrderDoc, "userId" | "orderNumber">>();
  if (!existing) return "not-found";
  const ownerId = session.metadata?.userId;
  if (!existing.userId || !ownerId || existing.userId !== ownerId) {
    console.warn(`[orders] ${existing.orderNumber}: session owner does not match the order; left unchanged`);
    return "not-owned";
  }

  const shipping = session.collected_information?.shipping_details ?? null;
  const details = session.customer_details;
  const address = shipping?.address ?? details?.address ?? null;
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

  // A holder rather than a `let`, so TypeScript keeps the type set inside the callback.
  const result: { order: OrderDoc | null } = { order: null };
  await conn.connection.transaction(async (tx) => {
    result.order = null; // the callback is retried on transient errors
    const order = await Order.findOneAndUpdate(
      { stripeSessionId: session.id, status: "pending", userId: ownerId },
      {
        $set: {
          status: "paid",
          paidAt: new Date(),
          customer: {
            name: shipping?.name ?? details?.name ?? undefined,
            email: details?.email ?? undefined,
            phone: details?.phone ?? undefined,
          },
          shippingAddress: address
            ? {
                line1: address.line1 ?? undefined,
                line2: address.line2 ?? undefined,
                city: address.city ?? undefined,
                state: address.state ?? undefined,
                postalCode: address.postal_code ?? undefined,
                country: address.country ?? undefined,
              }
            : undefined,
          amountPaid: (session.amount_total ?? 0) / 100,
          ...(paymentIntent ? { stripePaymentIntentId: paymentIntent } : {}),
        },
      },
      { returnDocument: "after", session: tx },
    ).lean<OrderDoc>();
    if (!order) return;

    const quantities = new Map<string, number>();
    for (const item of order.items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    const ids = [...quantities.keys()];
    await Product.bulkWrite(
      ids.map((id) => ({ updateOne: { filter: { _id: id }, update: { $inc: { stock: -quantities.get(id)! } } } })),
      { session: tx, timestamps: false },
    );
    // Never below zero (e.g. two buyers of the last piece at the same moment).
    await Product.updateMany({ _id: { $in: ids }, stock: { $lt: 0 } }, { $set: { stock: 0 } }, { session: tx, timestamps: false });
    result.order = order;
  });

  const updated = result.order;
  if (updated) {
    if (toPaise(updated.total) !== session.amount_total) {
      console.warn(`[orders] ${updated.orderNumber}: Stripe charged ${session.amount_total} paise, order total ${toPaise(updated.total)}`);
    }
    return "updated";
  }
  return (await Order.exists({ stripeSessionId: session.id })) ? "unchanged" : "not-found";
}

/** pending → cancelled (the Checkout Session expired unpaid). */
export async function markOrderCancelled(sessionId: string): Promise<"updated" | "unchanged"> {
  await dbConnect();
  const res = await Order.updateOne({ stripeSessionId: sessionId, status: "pending" }, { $set: { status: "cancelled" } });
  return res.modifiedCount ? "updated" : "unchanged";
}

export async function getOrderBySessionId(sessionId: string): Promise<OrderDoc | null> {
  await dbConnect();
  return Order.findOne({ stripeSessionId: sessionId }).lean<OrderDoc>();
}
