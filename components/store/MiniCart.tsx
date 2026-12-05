"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { X } from "lucide-react";
import Link from "next/link";
import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { buttonClasses } from "../ui/Button";
import { EASE_LUXE } from "@/lib/motion";
import { useIsClient } from "@/lib/use-is-client";
import { checkoutLink } from "@/lib/checkout-link";
import { useModal } from "@/lib/use-modal";
import CartLineItem, { AnimatedNumber } from "./CartLineItem";
import ShippingProgress from "./ShippingProgress";
import { useStore } from "./StoreProvider";

/** Slide-in bag from the right; opens after every Add to Cart. */
export default function MiniCart() {
  const { miniCartOpen: open, closeMiniCart, signedIn, lines, cartCount, subtotal } = useStore();
  const checkout = checkoutLink(signedIn, "Checkout");
  const isClient = useIsClient();
  const reduce = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useModal(open, closeMiniCart, panelRef, closeRef);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.5 }}
            onClick={closeMiniCart}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-[28rem] flex-col bg-cream text-charcoal outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
          >
            <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between border-b border-line px-6 md:px-8">
              <h2 id={titleId} className="font-serif text-2xl">
                Your Bag
                {cartCount > 0 && (
                  <span className="ml-3 align-middle font-sans text-xs tracking-[0.2em] text-muted">
                    ({cartCount} {cartCount === 1 ? "piece" : "pieces"})
                  </span>
                )}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeMiniCart}
                aria-label="Close bag"
                className="-mr-3 grid size-11 place-items-center transition-colors duration-500 hover:text-gold"
              >
                <X aria-hidden strokeWidth={1} className="size-5" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <span aria-hidden className="mb-8 h-px w-10 bg-gold" />
                <p className="font-serif text-[1.9rem] leading-tight">
                  Your bag is <em className="text-maroon">empty</em>
                </p>
                <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-muted">
                  Begin with a piece that will be worn for a lifetime, and passed on after.
                </p>
                <Link href="/shop" onNavigate={closeMiniCart} className={buttonClasses("primary", "dark", "mt-10")}>
                  Explore the Collection
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-6 py-5 md:px-8">
                  <ShippingProgress subtotal={subtotal} />
                </div>

                <ul className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <motion.li
                        key={line.key}
                        layout={!reduce}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: reduce ? 0 : 0.5, ease: EASE_LUXE }}
                        className="overflow-hidden border-b border-line last:border-b-0"
                      >
                        <div className="py-6">
                          <CartLineItem line={line} variant="compact" onNavigate={closeMiniCart} />
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="shrink-0 border-t border-line px-6 pb-6 pt-5 md:px-8 md:pb-8">
                  <div className="flex items-baseline justify-between">
                    <span className="eyebrow text-[0.62rem] text-charcoal/70">Subtotal</span>
                    <span className="font-serif text-xl tabular-nums">
                      <AnimatedNumber value={subtotal} />
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs tracking-wide text-muted">Taxes included. Shipping calculated in your bag.</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link href="/cart" onNavigate={closeMiniCart} className={buttonClasses("outline", "dark", "px-4")}>
                      View Bag
                    </Link>
                    <Link href={checkout.href} onNavigate={closeMiniCart} className={buttonClasses("primary", "dark", "px-4")}>
                      {checkout.label}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
