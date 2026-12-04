"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { EASE_LUXE } from "@/lib/motion";

/** "Add ₹X more for complimentary shipping", with a fine gold progress line. */
export default function ShippingProgress({ subtotal }: { subtotal: number }) {
  const reduce = useReducedMotion();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

  return (
    <div>
      <p className="text-[0.8rem] leading-relaxed tracking-wide text-charcoal/80" aria-live="polite">
        {remaining > 0 ? (
          <>
            Add <span className="text-maroon">{formatPrice(remaining)}</span> more for complimentary shipping
          </>
        ) : (
          <>
            Your order ships <em className="font-serif text-[0.95rem] text-maroon">complimentary</em>, fully insured
          </>
        )}
      </p>
      <div aria-hidden className="mt-3 h-px w-full bg-line">
        <motion.div
          className="h-px w-full origin-left bg-gold"
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ duration: reduce ? 0 : 0.9, ease: EASE_LUXE }}
        />
      </div>
    </div>
  );
}
