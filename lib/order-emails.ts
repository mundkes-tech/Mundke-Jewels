import "server-only";
import { Order, type OrderDoc } from "@/models/Order";
import { dbConnect } from "./db";
import { maskEmail, ownerEmail, sendEmail } from "./email";
import { siteUrl } from "./emails/layout";
import { orderConfirmationEmail, ownerOrderEmail } from "./emails/templates";

/*
 * Emails for a paid order: the customer's confirmation and the owner's
 * notification, each sent at most once.
 *
 * Exactly-once: before sending, the order is CLAIMED with a conditional update
 * (`emailSentAt` / `ownerNotifiedAt` must not exist yet). Only the caller that
 * wins the claim sends, so a replayed or concurrent webhook sends nothing. If
 * the send fails, the claim is released so a later delivery can try again.
 * Resend's idempotency key (order number) is a second guard for 24 hours.
 *
 * Never throws: email trouble is logged and never reaches the webhook response.
 */

type Flag = "emailSentAt" | "ownerNotifiedAt";

async function claim(orderNumber: string, flag: Flag): Promise<OrderDoc | null> {
  return Order.findOneAndUpdate(
    { orderNumber, status: { $in: ["paid", "shipped", "delivered"] }, [flag]: { $exists: false } },
    { $set: { [flag]: new Date() } },
    { returnDocument: "after", timestamps: false },
  ).lean<OrderDoc>();
}

async function release(orderNumber: string, flag: Flag) {
  await Order.updateOne({ orderNumber }, { $unset: { [flag]: 1 } }, { timestamps: false });
}

/**
 * Where "View your order" points: the account order page for orders that
 * belong to an account (placed while signed in), otherwise the success page
 * for the Stripe session, which shows the order to whoever holds the link.
 */
export function orderUrl(
  order: Pick<OrderDoc, "orderNumber" | "stripeSessionId"> & { userId?: string },
  { hasAccount = Boolean(order.userId) } = {},
): string {
  return hasAccount
    ? siteUrl(`/account/orders/${encodeURIComponent(order.orderNumber)}`)
    : siteUrl(`/checkout/success?session_id=${encodeURIComponent(order.stripeSessionId)}`);
}

export type OrderEmailResult = { customer: "sent" | "already-sent" | "no-email" | "failed"; owner: "sent" | "already-sent" | "no-owner" | "failed" };

export async function sendOrderEmails(stripeSessionId: string): Promise<OrderEmailResult | null> {
  try {
    await dbConnect();
    const found = await Order.findOne({ stripeSessionId }, { orderNumber: 1, status: 1 }).lean<Pick<OrderDoc, "orderNumber" | "status">>();
    if (!found || found.status === "pending" || found.status === "cancelled") return null;
    const { orderNumber } = found;
    const result: OrderEmailResult = { customer: "already-sent", owner: "already-sent" };

    // Customer confirmation
    const forCustomer = await claim(orderNumber, "emailSentAt");
    if (forCustomer) {
      const to = forCustomer.customer?.email;
      if (!to) {
        result.customer = "no-email"; // keep the claim: there is nobody to send to
      } else {
        const sent = await sendEmail({
          to,
          email: orderConfirmationEmail(forCustomer, { orderUrl: orderUrl(forCustomer) }),
          replyTo: process.env.OWNER_EMAIL?.trim() || undefined,
          idempotencyKey: `order-confirmation/${orderNumber}`,
          tag: "order-confirmation",
        });
        result.customer = sent.ok ? "sent" : "failed";
        if (!sent.ok) await release(orderNumber, "emailSentAt");
      }
    }

    // Owner notification
    const owner = ownerEmail();
    if (!owner) {
      result.owner = "no-owner";
    } else {
      const forOwner = await claim(orderNumber, "ownerNotifiedAt");
      if (forOwner) {
        const sent = await sendEmail({
          to: owner,
          email: ownerOrderEmail(forOwner, { stripeTestMode: !process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_") }),
          replyTo: forOwner.customer?.email,
          idempotencyKey: `owner-order/${orderNumber}`,
          tag: "owner-order",
        });
        result.owner = sent.ok ? "sent" : "failed";
        if (!sent.ok) await release(orderNumber, "ownerNotifiedAt");
      }
    }

    console.info(`[order-emails] ${orderNumber}: customer ${result.customer}, owner ${result.owner}${owner ? ` (${maskEmail(owner)})` : ""}`);
    return result;
  } catch (error) {
    console.error(`[order-emails] ${stripeSessionId.slice(0, 16)}…: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}
