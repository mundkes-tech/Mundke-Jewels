"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Lock, RefreshCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { switchAccountAction } from "@/lib/actions/auth";
import { createCheckoutSession } from "@/lib/actions/checkout";
import { CHECKOUT_SIGN_IN_HREF } from "@/lib/checkout-link";
import { formatPrice } from "@/lib/format";
import { EASE_LUXE } from "@/lib/motion";
import { buttonClasses } from "../ui/Button";
import TestModeNote from "../layout/TestModeNote";
import { AnimatedNumber } from "../store/CartLineItem";
import { useStore } from "../store/StoreProvider";

const TRUST: { label: string; Icon: LucideIcon }[] = [
  { label: "BIS Hallmarked", Icon: ShieldCheck },
  { label: "Insured Shipping", Icon: Truck },
  { label: "Lifetime Exchange", Icon: RefreshCcw },
];

interface CheckoutClient {
  name: string;
  email: string;
}

/**
 * Order review + "Pay securely". Prices shown here come from the catalogue for
 * display only: the server action re-prices every line from MongoDB and sends
 * only product ids, sizes, metals and quantities.
 * `client` is the signed-in account (checkout requires one; the page checks).
 * The server action takes the identity from the session, never from here:
 * this is for display only.
 */
export default function CheckoutView({ client }: { client: CheckoutClient }) {
  const { ready, lines, cartCount, subtotal, shipping } = useStore();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <CheckoutSkeleton />;

  if (lines.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
        className="mx-auto flex max-w-lg flex-col items-center py-24 text-center md:py-32"
      >
        <span aria-hidden className="h-px w-12 bg-gold" />
        <p className="mt-10 font-serif text-[2rem] leading-tight md:text-[2.5rem]">
          Nothing to <em className="text-maroon">review</em> yet
        </p>
        <p className="mt-5 max-w-[38ch] leading-relaxed text-muted">
          Your bag is empty. Choose a piece from the collection and it will be waiting here.
        </p>
        <Link href="/shop" className={buttonClasses("primary", "dark", "mt-12")}>
          Explore the Collection
        </Link>
      </motion.div>
    );
  }

  function pay() {
    setError(null);
    startTransition(async () => {
      const result = await createCheckoutSession(
        lines.map(({ productId, size, metal, quantity }) => ({ productId, size, metal, quantity })),
      );
      // On success the action redirects to Stripe and never returns.
      if (result?.code === "AUTH_REQUIRED") router.push(CHECKOUT_SIGN_IN_HREF);
      else if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="mt-10 grid gap-14 md:mt-12 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
      <section aria-labelledby="review-title" className="lg:col-span-7 xl:col-span-8">
        <div className="flex items-baseline justify-between border-b border-line pb-4">
          <h2 id="review-title" className="eyebrow text-[0.6rem] text-muted">
            {cartCount} {cartCount === 1 ? "Piece" : "Pieces"}
          </h2>
          <Link href="/cart" className="eyebrow inline-flex min-h-11 items-center text-[0.6rem] text-maroon">
            <span className="link-underline [--underline-color:var(--color-gold)]">Edit bag</span>
          </Link>
        </div>
        <ul>
          {lines.map((line) => {
            const image = line.item.images[0];
            const details = [line.size && `Size ${line.size}`, line.metal].filter(Boolean).join(" · ");
            return (
              <li key={line.key} className="flex gap-5 border-b border-line py-7 md:gap-8">
                <Link href={`/product/${line.item.slug}`} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-ivory md:w-28">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 112px, 80px"
                    placeholder={image.blurDataURL ? "blur" : "empty"}
                    blurDataURL={image.blurDataURL}
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:gap-6">
                  <div className="min-w-0">
                    <p className="font-serif text-lg leading-snug md:text-xl">{line.item.name}</p>
                    {details && <p className="mt-1.5 text-sm text-muted">{details}</p>}
                    <p className="mt-1.5 text-sm tabular-nums text-muted">
                      {line.quantity} × {formatPrice(line.item.price)}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums tracking-wide sm:pt-1">{formatPrice(line.lineTotal)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside aria-labelledby="pay-title" className="lg:col-span-5 xl:col-span-4">
        <div className="bg-ivory/70 px-6 py-8 md:px-9 md:py-10 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
          <h2 id="pay-title" className="font-serif text-[1.7rem] leading-none">
            Order Summary
          </h2>

          <dl className="mt-8 flex flex-col gap-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">
                <AnimatedNumber value={subtotal} />
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Shipping</dt>
              <dd className={shipping === 0 ? "italic text-maroon" : "tabular-nums"}>
                {shipping === 0 ? "Complimentary" : <AnimatedNumber value={shipping} />}
              </dd>
            </div>
            <div className="hairline my-2" />
            <div className="flex items-baseline justify-between gap-4">
              <dt className="eyebrow text-[0.62rem] text-charcoal">Total</dt>
              <dd className="font-serif text-2xl tabular-nums">
                <AnimatedNumber value={subtotal + shipping} />
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-right text-xs tracking-wide text-muted">Taxes included</p>

          <button
            type="button"
            onClick={pay}
            disabled={pending}
            aria-busy={pending}
            className={buttonClasses("primary", "dark", "mt-8 w-full overflow-hidden disabled:opacity-100")}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={pending ? "pending" : "idle"}
                initial={{ opacity: 0, y: reduce ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -6 }}
                transition={{ duration: reduce ? 0 : 0.35, ease: EASE_LUXE }}
                className="inline-flex items-center gap-3"
              >
                {pending ? (
                  "Opening secure checkout"
                ) : (
                  <>
                    <Lock aria-hidden strokeWidth={1.25} className="size-3.5 text-gold-soft" />
                    Pay securely
                  </>
                )}
              </motion.span>
            </AnimatePresence>
            {pending && (
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-px overflow-hidden">
                <motion.span
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-gold-soft to-transparent"
                  initial={{ left: "-33%" }}
                  animate={{ left: "100%" }}
                  transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity }}
                />
              </span>
            )}
          </button>

          <div aria-live="assertive" className="min-h-0">
            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: reduce ? 0 : 0.5, ease: EASE_LUXE }}
                  className="overflow-hidden"
                >
                  <span className="mt-5 block border-l border-maroon/60 pl-4 text-sm leading-relaxed text-maroon">{error}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed tracking-wide text-muted">
            You&rsquo;ll complete payment on Stripe&rsquo;s secure page, then return here.
          </p>

          <div className="mt-6 border-t border-line pt-6 text-center text-xs leading-relaxed text-muted">
            {client.name && <p className="font-serif text-base text-charcoal">{client.name}</p>}
            <p className="mt-1">
              Signed in as <span className="break-all text-charcoal">{client.email}</span>
            </p>
            <form action={switchAccountAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center text-xs text-muted transition-colors duration-500 hover:text-charcoal"
              >
                Not you?&nbsp;
                <span className="link-underline text-charcoal [--underline-color:var(--color-gold)]">Sign out</span>
              </button>
            </form>
          </div>

          <TestModeNote className="mt-6 border-t border-line pt-6" />

          <ul className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-7">
            {TRUST.map(({ label, Icon }) => (
              <li key={label} className="flex flex-col items-center gap-2.5 text-center">
                <Icon aria-hidden strokeWidth={1} className="size-5 text-gold-ink" />
                <span className="eyebrow text-[0.5rem] leading-snug tracking-[0.16em] text-charcoal/75">{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div aria-busy aria-label="Loading your order" className="mt-10 grid gap-14 md:mt-12 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
      <div className="lg:col-span-7 xl:col-span-8">
        <div className="h-[2.75rem] border-b border-line" />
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
      <div className="h-[34rem] animate-pulse bg-ivory/70 lg:col-span-5 xl:col-span-4" />
    </div>
  );
}
