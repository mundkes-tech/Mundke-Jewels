import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/auth";
import AccountFrame, { StatusBadge, formatOrderDate } from "@/components/account/AccountFrame";
import { listOwnOrders } from "@/lib/account-orders";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "My Orders",
  description:
    "Every order you have placed with Mundke Jewels, with its status, pieces and total, from the moment it is confirmed to the day it reaches your door.",
  path: "/account/orders",
  noindex: true,
});

export default function OrdersPage() {
  return (
    <AccountFrame active="orders" title={<>Your <em className="text-maroon">orders</em></>}>
      <Suspense fallback={<OrdersSkeleton />}>
        <Orders />
      </Suspense>
    </AccountFrame>
  );
}

async function Orders() {
  const user = await currentUser();
  if (!user) redirect("/login?callbackUrl=/account/orders");
  const orders = await listOwnOrders(user.id);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <p className="font-serif text-[1.9rem] leading-snug">No orders yet</p>
        <p className="mt-4 max-w-[40ch] leading-relaxed text-muted">
          When you buy while signed in, or with this account&rsquo;s email, your orders will appear here.
        </p>
        <Link href="/shop" className="eyebrow link-underline mt-8 inline-flex min-h-11 items-center text-[0.62rem] [--underline-color:var(--color-gold)]">
          Explore the collection
        </Link>
      </div>
    );
  }

  return (
    <ul className="border-t border-line">
      {orders.map((o) => {
        const pieces = o.items.reduce((n, i) => n + i.quantity, 0);
        return (
          <li key={o.orderNumber} className="border-b border-line">
            <Link
              href={`/account/orders/${o.orderNumber}`}
              className="group grid grid-cols-[4rem_1fr] items-center gap-x-5 gap-y-3 py-6 md:grid-cols-[4.5rem_1.4fr_1fr_1fr_auto] md:gap-x-8"
            >
              <div className="relative row-span-2 aspect-[4/5] overflow-hidden bg-ivory md:row-span-1">
                {o.items[0]?.image && (
                  <Image src={o.items[0].image} alt="" fill sizes="72px" className="object-cover mix-blend-multiply" />
                )}
              </div>
              <div>
                <p className="font-serif text-lg leading-snug">
                  <span className="link-underline [--underline-color:var(--color-gold)]">{o.orderNumber}</span>
                </p>
                <p className="mt-1 text-sm text-muted">
                  {formatOrderDate(o.createdAt)} · {pieces} {pieces === 1 ? "piece" : "pieces"}
                </p>
              </div>
              <div className="col-start-2 flex items-center justify-between gap-4 md:col-start-auto md:contents">
                <div className="md:justify-self-start">
                  <StatusBadge status={o.status} />
                </div>
                <p className="text-[0.95rem] tabular-nums md:justify-self-end">{formatPrice(o.total)}</p>
              </div>
              <span aria-hidden className="hidden text-gold-ink transition-transform duration-500 group-hover:translate-x-1 md:block">
                →
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function OrdersSkeleton() {
  return (
    <ul aria-busy aria-label="Loading your orders" className="border-t border-line">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex items-center gap-6 border-b border-line py-6">
          <div className="aspect-[4/5] w-16 animate-pulse bg-ivory" />
          <div className="flex-1">
            <div className="h-4 w-40 bg-line" />
            <div className="mt-3 h-3 w-28 bg-line/70" />
          </div>
        </li>
      ))}
    </ul>
  );
}
