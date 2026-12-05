import { Schema, model, models, type Model } from "mongoose";

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** A snapshot of the piece as it was sold: later catalogue edits never rewrite an order. */
export interface OrderItemDoc {
  productId: string;
  slug: string;
  name: string;
  image: string;
  size?: string;
  metal?: string;
  /** Whole rupees, priced on the server. */
  unitPrice: number;
  quantity: number;
}

export interface AddressDoc {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface OrderDoc {
  orderNumber: string;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  status: OrderStatus;
  /** The account that placed it. Required on new orders; only legacy guest orders lack it. */
  userId?: string;
  customer?: { name?: string; email?: string; phone?: string };
  shippingAddress?: AddressDoc;
  items: OrderItemDoc[];
  /** Whole rupees. */
  subtotal: number;
  shipping: number;
  total: number;
  /** What Stripe actually charged, in whole rupees (set when paid). */
  amountPaid?: number;
  currency: "inr";
  paidAt?: Date;
  /** Customer confirmation email sent (claimed atomically before sending; see lib/order-emails.ts). */
  emailSentAt?: Date;
  /** Owner notification email sent. */
  ownerNotifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<OrderItemDoc>(
  {
    productId: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    size: String,
    metal: String,
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const AddressSchema = new Schema<AddressDoc>(
  { line1: String, line2: String, city: String, state: String, postalCode: String, country: String },
  { _id: false },
);

const OrderSchema = new Schema<OrderDoc>(
  {
    orderNumber: { type: String, required: true, unique: true },
    stripeSessionId: { type: String, required: true, unique: true },
    stripePaymentIntentId: String,
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    // Required for every new order (checkout needs an account). Older guest orders
    // without it stay as they are: updates don't re-run validation.
    userId: { type: String, index: true, required: true },
    customer: { name: String, email: { type: String, lowercase: true, trim: true }, phone: String },
    shippingAddress: AddressSchema,
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    amountPaid: Number,
    currency: { type: String, enum: ["inr"], default: "inr" },
    paidAt: Date,
    emailSentAt: Date,
    ownerNotifiedAt: Date,
  },
  { timestamps: true },
);

OrderSchema.index({ "customer.email": 1 });

export const Order: Model<OrderDoc> = (models.Order as Model<OrderDoc>) ?? model<OrderDoc>("Order", OrderSchema);
