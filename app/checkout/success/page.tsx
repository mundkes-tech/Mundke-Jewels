import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { currentUser } from "@/auth";
import { Suspense, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import FadeIn from "@/components/ui/FadeIn";
import ClearCartOnSuccess from "@/components/checkout/ClearCartOnSuccess";
import SerifPrice from "@/components/ui/SerifPrice";
import { formatPrice } from "@/lib/format";
import { getOrderBySessionId, markOrderPaid } from "@/lib/orders";
import { CHECKOUT_SESSION_ID, getStripe, isSessionOwner, type CheckoutSession } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Thank You",
  description:
    "Thank you for your order. Your Mundke Jewels confirmation, with your order number, the pieces you chose, your total and where we will deliver them.",
  robots: { index: false, follow: false },
};

type SearchParams = PageProps<"/checkout/success">["searchParams"];

/**
 * Stripe returns here with ?session_id=… Signed-in clients only, and only for
 * their own session: proxy.ts redirects signed-out visitors to sign in and
 * answers 404 when the session belongs to another account; both checks are
 * repeated here. The session is retrieved from Stripe (never trusted from the
 * URL), the order is reconciled (idempotent, in case the webhook has not
 * arrived yet) and the bag is cleared only when paid.
 */
export default function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <section className="container-luxe pb-24 pt-[calc(var(--header-h)+3rem)] md:pb-32 md:pt-[calc(var(--header-h)+5rem)]">
      <Suspense fallback={<SuccessSkeleton />}>
        <SuccessView searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

interface ViewItem {
  key: string;
  name: string;
  image?: string;
  details?: string;
  quantity: number;
  total: number;
}

async function SuccessView({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).session_id;
  // Request time only: never during a (runtime) prerender or a prefetch.
  await connection();
  const sessionId = typeof raw === "string" && CHECKOUT_SESSION_ID.test(raw) ? raw : null;
  const user = await currentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(`/checkout/success${sessionId ? `?session_id=${sessionId}` : ""}`)}`);
  if (!sessionId) return <Gentle title="We couldn't find that order" body="This confirmation link looks incomplete. If you have just paid, your order is safe with us: please contact our atelier and we will confirm it personally." />;

  let session: CheckoutSession;
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId);
  } catch (error) {
    console.error("[success] session lookup failed:", error instanceof Error ? error.message : error);
    return <Gentle title="We couldn't find that order" body="We were unable to look up this payment just now. If you have just paid, your order is safe with us: please refresh in a moment or contact our atelier." />;
  }

  // Someone else's checkout: as if it did not exist.
  if (!isSessionOwner(session, user.id)) notFound();

  if (session.payment_status !== "paid") {
    return (
      <Gentle
        title={
          <>
            Your payment is <em className="text-maroon">not complete</em>
          </>
        }
        body="No payment has been taken for this order yet, and your bag is exactly as you left it. You can return to it and try again whenever you are ready."
        action={{ label: "Return to your bag", href: "/cart" }}
      />
    );
  }

  // Reconcile now (the webhook does the same; whichever runs second changes nothing).
  const reconciled = await markOrderPaid(session)
    .then(async (result) => (result === "not-owned" ? ("not-owned" as const) : getOrderBySessionId(sessionId)))
    .catch((error: unknown) => {
      console.error("[success] order lookup failed:", error instanceof Error ? error.message : error);
      return null;
    });
  // The order on file does not belong to this session's account: nothing to show (or clear).
  if (reconciled === "not-owned") notFound();
  const order = reconciled;

  let items: ViewItem[];
  if (order) {
    items = order.items.map((item, i) => ({
      key: `${item.productId}-${i}`,
      name: item.name,
      image: item.image,
      details: [item.size && `Size ${item.size}`, item.metal].filter(Boolean).join(" · ") || undefined,
      quantity: item.quantity,
      total: item.unitPrice * item.quantity,
    }));
  } else {
    // Database unreachable: fall back to what Stripe knows.
    const lineItems = await getStripe().checkout.sessions.listLineItems(sessionId, { limit: 50 });
    items = lineItems.data
      .filter((li) => li.description !== "Insured shipping")
      .map((li) => ({ key: li.id, name: li.description ?? "Your piece", quantity: li.quantity ?? 1, total: (li.amount_total ?? 0) / 100 }));
  }

  const orderNumber = order?.orderNumber ?? session.metadata?.orderNumber ?? "";
  const shippingDetails = session.collected_information?.shipping_details;
  const name = shippingDetails?.name ?? session.customer_details?.name ?? "";
  const firstName = name.split(/\s+/)[0];
  const address = shippingDetails?.address;
  const total = order?.total ?? (session.amount_total ?? 0) / 100;
  const shipping = order?.shipping ?? 0;
  const subtotal = order?.subtotal ?? total - shipping;
  const placed = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(
    order?.paidAt ?? new Date(session.created * 1000),
  );

  return (
    <>
      <ClearCartOnSuccess sessionId={sessionId} />

      <FadeIn y={16} className="mx-auto max-w-2xl text-center">
        <span aria-hidden className="mx-auto block h-px w-12 bg-gold" />
        <p className="eyebrow mt-8 text-gold-ink">Order Confirmed</p>
        <h1 className="mt-6 text-[2.6rem] leading-[1.06] md:text-6xl">
          Thank you{firstName ? <>, <em className="text-maroon">{firstName}</em></> : null}
        </h1>
        <p className="mx-auto mt-7 max-w-[46ch] leading-relaxed text-muted">
          Your payment has been received and your pieces are being prepared at our atelier for fully insured delivery.
        </p>
        {orderNumber && (
          <p className="eyebrow mt-8 text-[0.62rem] text-charcoal/80">
            Order <span className="tabular-nums tracking-[0.2em] text-charcoal">{orderNumber}</span>
          </p>
        )}
      </FadeIn>

      <div className="mt-16 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
        <FadeIn delay={0.1} className="lg:col-span-7 xl:col-span-8">
          <h2 className="eyebrow border-b border-line pb-4 text-[0.6rem] text-muted">Your pieces</h2>
          <ul>
            {items.map((item) => (
              <li key={item.key} className="flex gap-5 border-b border-line py-7 md:gap-8">
                {item.image && (
                  <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-ivory md:w-28">
                    <Image src={item.image} alt="" fill sizes="(min-width: 768px) 112px, 80px" className="object-cover" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:gap-6">
                  <div className="min-w-0">
                    <p className="font-serif text-lg leading-snug md:text-xl">{item.name}</p>
                    {item.details && <p className="mt-1.5 text-sm text-muted">{item.details}</p>}
                    <p className="mt-1.5 text-sm tabular-nums text-muted">Quantity {item.quantity}</p>
                  </div>
                  <p className="text-sm tabular-nums tracking-wide sm:pt-1">{formatPrice(item.total)}</p>
                </div>
              </li>
            ))}
          </ul>
        </FadeIn>

        <FadeIn delay={0.18} className="lg:col-span-5 xl:col-span-4">
          <div className="bg-ivory/70 px-6 py-8 md:px-9 md:py-10">
            <dl className="flex flex-col gap-4 text-sm">
              <Row label="Placed">{placed}</Row>
              <Row label="Payment">Paid by card</Row>
              <div className="hairline my-2" />
              <Row label="Subtotal">{formatPrice(subtotal)}</Row>
              <Row label="Shipping">{shipping === 0 ? <span className="italic text-maroon">Complimentary</span> : formatPrice(shipping)}</Row>
              <div className="hairline my-2" />
              <div className="flex items-baseline justify-between gap-4">
                <dt className="eyebrow text-[0.62rem] text-charcoal">Total paid</dt>
                <dd className="font-serif text-2xl tabular-nums">
                  <SerifPrice amount={total} />
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-right text-xs tracking-wide text-muted">Taxes included</p>

            {address && (
              <div className="mt-8 border-t border-line pt-7">
                <p className="eyebrow text-[0.58rem] text-gold-ink">Delivering to</p>
                <address className="mt-4 text-sm not-italic leading-relaxed text-charcoal/85">
                  {name && (
                    <>
                      {name}
                      <br />
                    </>
                  )}
                  {[address.line1, address.line2].filter(Boolean).join(", ")}
                  <br />
                  {[address.city, address.state, address.postal_code].filter(Boolean).join(", ")}
                  <br />
                  {address.country === "IN" ? "India" : address.country}
                </address>
              </div>
            )}
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={0.24} className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 md:mt-20">
        <Button href="/shop">Continue exploring</Button>
        <Button href="/" variant="text">
          Return home
        </Button>
      </FadeIn>
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right tabular-nums">{children}</dd>
    </div>
  );
}

function Gentle({ title, body, action }: { title: ReactNode; body: string; action?: { label: string; href: string } }) {
  return (
    <FadeIn y={16} className="mx-auto flex max-w-xl flex-col items-center py-10 text-center md:py-16">
      <span aria-hidden className="h-px w-12 bg-gold" />
      <h1 className="mt-10 text-[2.25rem] leading-tight md:text-5xl">{title}</h1>
      <p className="mt-6 max-w-[44ch] leading-relaxed text-muted">{body}</p>
      <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
        <Button href={action?.href ?? "/shop"}>{action?.label ?? "Explore the Collection"}</Button>
        <Button href="/contact" variant="text">
          Contact the atelier
        </Button>
      </div>
    </FadeIn>
  );
}

function SuccessSkeleton() {
  return (
    <div aria-busy aria-label="Confirming your order">
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        <span aria-hidden className="h-px w-12 bg-gold" />
        <div className="mt-8 h-2.5 w-28 bg-line" />
        <div className="mt-7 h-12 w-3/4 animate-pulse bg-line/80 md:h-16" />
        <div className="mt-7 h-3 w-2/3 bg-line/70" />
      </div>
      <div className="mt-16 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="h-[2.1rem] border-b border-line" />
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-5 border-b border-line py-7 md:gap-8">
              <div className="aspect-[4/5] w-20 animate-pulse bg-ivory md:w-28" />
              <div className="flex flex-1 flex-col gap-3 pt-1">
                <div className="h-5 w-1/2 bg-line" />
                <div className="h-3 w-1/4 bg-line/70" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-[26rem] animate-pulse bg-ivory/70 lg:col-span-5 xl:col-span-4" />
      </div>
    </div>
  );
}
