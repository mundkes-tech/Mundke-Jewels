import "server-only";
import { Order, type OrderDoc, type OrderStatus } from "@/models/Order";
import { dbConnect } from "./db";

/*
 * Orders as the account pages see them. Every query is scoped by userId, so a
 * client can only ever read their own orders: a guessed order number for
 * someone else matches nothing (and the proxy turns that into a 404).
 * Results are plain serialisable objects with nothing internal (no Stripe ids,
 * no email-flag timestamps).
 */

export interface AccountOrderItem {
  slug: string;
  name: string;
  image: string;
  size?: string;
  metal?: string;
  unitPrice: number;
  quantity: number;
}

export interface AccountOrder {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
  updatedAt: string;
  customer?: { name?: string; email?: string; phone?: string };
  shippingAddress?: OrderDoc["shippingAddress"];
  items: AccountOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

const ORDER_NUMBER = /^MJ-\d{4}-\d{4,6}$/;

function toAccountOrder(o: OrderDoc): AccountOrder {
  return {
    orderNumber: o.orderNumber,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    paidAt: o.paidAt?.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    customer: o.customer ? { name: o.customer.name, email: o.customer.email, phone: o.customer.phone } : undefined,
    shippingAddress: o.shippingAddress
      ? {
          line1: o.shippingAddress.line1,
          line2: o.shippingAddress.line2,
          city: o.shippingAddress.city,
          state: o.shippingAddress.state,
          postalCode: o.shippingAddress.postalCode,
          country: o.shippingAddress.country,
        }
      : undefined,
    items: o.items.map((i) => ({
      slug: i.slug,
      name: i.name,
      image: i.image,
      size: i.size,
      metal: i.metal,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
    })),
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
  };
}

/**
 * The user's orders, newest first. Abandoned checkouts (still pending, or
 * expired and cancelled before payment) are left out: they were never orders
 * from the client's point of view.
 */
export async function listOwnOrders(userId: string): Promise<AccountOrder[]> {
  await dbConnect();
  const orders = await Order.find({ userId, paidAt: { $exists: true } })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean<OrderDoc[]>();
  return orders.map(toAccountOrder);
}

/** One order, only if it belongs to this user (and was ever paid). */
export async function findOwnOrder(userId: string, orderNumber: string): Promise<AccountOrder | null> {
  if (!ORDER_NUMBER.test(orderNumber)) return null;
  await dbConnect();
  const order = await Order.findOne({ orderNumber, userId, paidAt: { $exists: true } }).lean<OrderDoc>();
  return order ? toAccountOrder(order) : null;
}
