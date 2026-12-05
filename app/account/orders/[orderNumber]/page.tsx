import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/auth";
import AccountFrame, { StatusBadge, formatOrderDate } from "@/components/account/AccountFrame";
import SerifPrice from "@/components/ui/SerifPrice";
import { findOwnOrder, type AccountOrder } from "@/lib/account-orders";
import { formatPhone, formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Order Details",
  description:
    "The pieces, delivery address, totals and progress of your Mundke Jewels order, from confirmation in our atelier to insured delivery at your door.",
  robots: { index: false, follow: false },
};

type Params = PageProps<"/account/orders/[orderNumber]">["params"];

/**
 * One order. Ownership is checked twice on the server: proxy.ts rewrites
 * someone else's order number to a real 404 before rendering, and the query
 * here is scoped to the signed-in user's id (notFound() otherwise).
 */
export default function OrderPage({ params }: PageProps<"/account/orders/[orderNumber]">) {
  return (
    <AccountFrame active="orders" eyebrow="Order details" title={<Suspense fallback={<span className="inline-block h-[0.9em] w-64 bg-line align-middle" />}><OrderTitle params={params} /></Suspense>}>
      <Suspense fallback={<DetailSkeleton />}>
        <OrderDetail params={params} />
      </Suspense>
    </AccountFrame>
  );
}

async function OrderTitle({ params }: { params: Params }) {
  const { orderNumber } = await params;
  return <>{decodeURIComponent(orderNumber)}</>;
}

async function OrderDetail({ params }: { params: Params }) {
  const { orderNumber } = await params;
  const user = await currentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(`/account/orders/${orderNumber}`)}`);
  const order = await findOwnOrder(user.id, decodeURIComponent(orderNumber));
  if (!order) notFound();

  const a = order.shippingAddress;
  const address = a ? [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(", "), a.postalCode, a.country === "IN" ? "India" : a.country].filter(Boolean) : [];

  return (
    <div className="grid gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-24">
      <div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <StatusBadge status={order.status} />
          <p className="text-sm text-muted">Placed {formatOrderDate(order.createdAt)}</p>
        </div>

        <h2 className="sr-only">Pieces</h2>
        <ul className="mt-10 border-t border-line">
          {order.items.map((item, i) => (
            <li key={`${item.slug}-${i}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-5 border-b border-line py-6 md:grid-cols-[5.5rem_1fr_auto] md:gap-8">
              <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
                {item.image && <Image src={item.image} alt="" fill sizes="88px" className="object-cover mix-blend-multiply" />}
              </div>
              <div>
                <p className="font-serif text-lg leading-snug">
                  <Link href={`/product/${item.slug}`} className="link-underline max-md:-my-2.5 max-md:py-2.5 [--underline-color:var(--color-gold)]">
                    {item.name}
                  </Link>
                </p>
                <p className="mt-1.5 text-sm text-muted">
                  {[item.size && `Size ${item.size}`, item.metal, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="text-[0.95rem] tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <dl className="ml-auto mt-8 max-w-xs space-y-3 text-[0.95rem]">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Insured shipping</dt>
            <dd className="tabular-nums">{order.shipping === 0 ? "Complimentary" : formatPrice(order.shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-4 font-serif text-xl">
            <dt>Total</dt>
            <dd className="tabular-nums">
              <SerifPrice amount={order.total} />
            </dd>
          </div>
          <p className="text-right text-xs text-muted">Taxes included</p>
        </dl>
      </div>

      <aside className="flex flex-col gap-12">
        <section aria-labelledby="timeline-title">
          <h2 id="timeline-title" className="eyebrow text-[0.6rem] text-gold-ink">Status</h2>
          <Timeline order={order} />
        </section>
        <section aria-labelledby="address-title">
          <h2 id="address-title" className="eyebrow text-[0.6rem] text-gold-ink">Delivering to</h2>
          <address className="mt-5 not-italic leading-relaxed">
            {order.customer?.name && <span className="block font-serif text-lg">{order.customer.name}</span>}
            {address.length ? address.map((line) => <span key={line} className="block text-[0.95rem] text-charcoal/80">{line}</span>) : <span className="text-muted">No address on file.</span>}
            {order.customer?.phone && <span className="mt-2 block text-sm text-muted">{formatPhone(order.customer.phone)}</span>}
          </address>
        </section>
        <p className="text-sm leading-relaxed text-muted">
          A question about this order? <Link href="/contact" className="link-underline text-charcoal [--underline-color:var(--color-gold)]">Contact our concierge</Link> and quote <span className="whitespace-nowrap">{order.orderNumber}</span>.
        </p>
      </aside>
    </div>
  );
}

const STEPS = [
  { key: "placed", label: "Order placed" },
  { key: "paid", label: "Confirmed and in the atelier" },
  { key: "shipped", label: "Shipped, insured" },
  { key: "delivered", label: "Delivered" },
] as const;

function Timeline({ order }: { order: AccountOrder }) {
  const reached = { pending: 0, paid: 1, shipped: 2, delivered: 3, cancelled: -1 }[order.status];
  const dates: Partial<Record<(typeof STEPS)[number]["key"], string>> = {
    placed: order.createdAt,
    ...(order.paidAt ? { paid: order.paidAt } : {}),
  };

  if (order.status === "cancelled") {
    return <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">This order was cancelled{order.paidAt ? " after payment; our concierge will be in touch about the refund." : "."}</p>;
  }

  return (
    <ol className="relative mt-6 space-y-7 border-l border-line pl-7">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        const current = i === reached;
        return (
          <li key={step.key} className="relative" aria-current={current ? "step" : undefined}>
            <span
              aria-hidden
              className={`absolute -left-[calc(1.75rem+3.5px)] top-1.5 size-[7px] rotate-45 border ${done ? "border-gold bg-gold" : "border-line bg-cream"}`}
            />
            <p className={`text-[0.95rem] ${done ? "text-charcoal" : "text-muted/70"}`}>{step.label}</p>
            {dates[step.key] && <p className="mt-1 text-xs text-muted">{formatOrderDate(dates[step.key]!)}</p>}
          </li>
        );
      })}
    </ol>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading the order" className="grid gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-24">
      <div>
        <div className="h-7 w-28 rounded-full bg-line" />
        <div className="mt-10 space-y-6 border-t border-line pt-6">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-6">
              <div className="aspect-[4/5] w-20 animate-pulse bg-ivory" />
              <div className="flex-1 space-y-3 pt-2">
                <div className="h-4 w-48 bg-line" />
                <div className="h-3 w-32 bg-line/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-64 animate-pulse bg-ivory/60" />
    </div>
  );
}
