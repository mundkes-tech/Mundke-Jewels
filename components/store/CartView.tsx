"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { RefreshCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "../ui/Button";
import { checkoutLink } from "@/lib/checkout-link";
import { EASE_LUXE } from "@/lib/motion";
import CartLineItem, { AnimatedNumber } from "./CartLineItem";
import ShippingProgress from "./ShippingProgress";
import { useStore } from "./StoreProvider";

const TRUST: { label: string; Icon: LucideIcon }[] = [
  { label: "BIS Hallmarked", Icon: ShieldCheck },
  { label: "Insured Shipping", Icon: Truck },
  { label: "Lifetime Exchange", Icon: RefreshCcw },
];

/** Lines on the left, a sticky summary on the right (stacked on mobile). */
export default function CartView() {
  const { ready, signedIn, lines, cartCount, subtotal, shipping, wishlist } = useStore();
  const checkout = checkoutLink(signedIn, "Proceed to Checkout");
  const reduce = useReducedMotion();

  if (!ready) return <CartSkeleton />;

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
          Your bag is <em className="text-maroon">waiting</em>
        </p>
        <p className="mt-5 max-w-[38ch] leading-relaxed text-muted">
          Every piece is hallmarked, certified and finished by hand. Begin with one that will be passed on.
        </p>
        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:gap-10">
          <Link href="/shop" className={buttonClasses()}>
            Explore the Collection
          </Link>
          {wishlist.length > 0 && (
            <Link href="/wishlist" className={buttonClasses("text")}>
              <span className="link-underline [--underline-color:var(--color-gold)]">
                View your wishlist ({wishlist.length})
              </span>
            </Link>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mt-10 grid gap-14 md:mt-12 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
      <div className="lg:col-span-7 xl:col-span-8">
        <div className="hidden justify-between border-b border-line pb-4 md:flex">
          <span className="eyebrow text-[0.6rem] text-muted">
            {cartCount} {cartCount === 1 ? "Piece" : "Pieces"}
          </span>
          <span className="eyebrow text-[0.6rem] text-muted">Total</span>
        </div>
        <h2 className="sr-only">Pieces in your bag</h2>
        <ul>
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <motion.li
                key={line.key}
                layout={!reduce}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: reduce ? 0 : 0.55, ease: EASE_LUXE }}
                className="overflow-hidden border-b border-line"
              >
                <div className="py-7 md:py-9">
                  <CartLineItem line={line} />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <Link href="/shop" className={buttonClasses("text", "dark", "mt-6")}>
          Continue shopping
        </Link>
      </div>

      <aside aria-labelledby="summary-title" className="lg:col-span-5 xl:col-span-4">
        <div className="bg-ivory/70 px-6 py-8 md:px-9 md:py-10 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
          <h2 id="summary-title" className="font-serif text-[1.7rem] leading-none">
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
              <dt className="eyebrow text-[0.62rem] text-charcoal">Estimated total</dt>
              <dd className="font-serif text-2xl tabular-nums">
                <AnimatedNumber value={subtotal + shipping} />
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-right text-xs tracking-wide text-muted">Taxes included</p>

          <div className="mt-8">
            <ShippingProgress subtotal={subtotal} />
          </div>

          <Link href={checkout.href} className={buttonClasses("primary", "dark", "mt-8 w-full")}>
            {checkout.label}
          </Link>

          <ul className="mt-8 grid grid-cols-3 gap-2 border-t border-line pt-7">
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

/** Matches the two-column layout so nothing jumps when the saved bag appears. */
function CartSkeleton() {
  return (
    <div aria-busy aria-label="Loading your bag" className="mt-10 grid gap-14 md:mt-12 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20">
      <div className="lg:col-span-7 xl:col-span-8">
        <div className="hidden h-[2.05rem] border-b border-line md:block" />
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-5 border-b border-line py-7 md:gap-8 md:py-9">
            <div className="aspect-[4/5] w-24 animate-pulse bg-ivory md:w-36" />
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <div className="h-5 w-1/2 bg-line" />
              <div className="h-3 w-1/4 bg-line/70" />
            </div>
          </div>
        ))}
      </div>
      <div className="h-[30rem] animate-pulse bg-ivory/70 lg:col-span-5 xl:col-span-4" />
    </div>
  );
}
