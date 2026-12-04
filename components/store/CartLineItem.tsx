"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MAX_QUANTITY } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { EASE_LUXE } from "@/lib/motion";
import { useStore, type ResolvedLine } from "./StoreProvider";

interface CartLineItemProps {
  line: ResolvedLine;
  /** "compact" in the mini cart, "full" on /cart. */
  variant?: "compact" | "full";
  onNavigate?: () => void;
}

export default function CartLineItem({ line, variant = "full", onNavigate }: CartLineItemProps) {
  const { setQuantity, removeLine } = useStore();
  const { item } = line;
  const href = `/product/${item.slug}`;
  const compact = variant === "compact";
  const [image] = item.images;
  const meta = [
    line.size ? `${shortSizeLabel(item.category)} ${line.size}` : null,
    line.metal ?? item.metal,
  ].filter(Boolean);

  return (
    <div className={`flex ${compact ? "gap-4" : "gap-5 md:gap-8"}`}>
      <Link
        href={href}
        onNavigate={onNavigate}
        tabIndex={-1}
        aria-hidden
        className={`relative aspect-[4/5] shrink-0 overflow-hidden bg-ivory ${compact ? "w-[5.5rem]" : "w-24 md:w-36"}`}
      >
        <Image
          src={image.src}
          alt=""
          fill
          sizes={compact ? "88px" : "(min-width: 768px) 144px, 96px"}
          placeholder={image.blurDataURL ? "blur" : "empty"}
          blurDataURL={image.blurDataURL}
          className="object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className={`font-serif leading-snug ${compact ? "text-[1.05rem]" : "text-lg md:text-[1.4rem]"}`}>
              <Link href={href} onNavigate={onNavigate} className="link-underline">
                {item.name}
              </Link>
            </h3>
            <p className="mt-1.5 text-xs tracking-wide text-muted">{meta.join(" · ")}</p>
          </div>
          <p className={`shrink-0 text-right tabular-nums tracking-wide ${compact ? "text-sm" : "text-[0.95rem] md:text-base"}`}>
            <AnimatedNumber value={line.lineTotal} />
          </p>
        </div>

        <div className={`mt-auto flex items-center justify-between gap-4 ${compact ? "pt-3" : "pt-5"}`}>
          <QuantityStepper
            value={line.quantity}
            label={item.name}
            onChange={(q) => setQuantity(line.key, q)}
          />
          <button
            type="button"
            onClick={() => removeLine(line.key)}
            aria-label={`Remove ${item.name} from your bag`}
            className="-mr-1 inline-flex min-h-11 items-center px-1 text-xs tracking-wide text-muted transition-colors duration-500 hover:text-maroon"
          >
            <span className="link-underline [--underline-color:var(--color-gold)]">Remove</span>
          </button>
        </div>
        {!compact && line.quantity > 1 && (
          <p className="mt-1 text-xs tracking-wide text-muted">{formatPrice(item.price)} each</p>
        )}
      </div>
    </div>
  );
}

export function QuantityStepper({
  value,
  label,
  onChange,
}: {
  value: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const btn =
    "grid size-11 place-items-center text-charcoal/80 transition-colors duration-500 hover:text-maroon disabled:pointer-events-none disabled:opacity-30";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="flex items-center border border-line">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus aria-hidden strokeWidth={1} className="size-3.5" />
      </button>
      <span aria-live="polite" className="w-7 text-center text-sm tabular-nums">
        <AnimatedNumber value={value} plain />
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label={value >= MAX_QUANTITY ? `Maximum of ${MAX_QUANTITY}` : "Increase quantity"}
      >
        <Plus aria-hidden strokeWidth={1} className="size-3.5" />
      </button>
    </div>
  );
}

/** Numbers roll softly when they change (quantity, line totals, subtotal). */
export function AnimatedNumber({ value, plain = false }: { value: number; plain?: boolean }) {
  const reduce = useReducedMotion();
  const text = plain ? String(value) : formatPrice(value);
  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: reduce ? 0 : "60%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : "-60%" }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
          className="inline-block"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function shortSizeLabel(category: string) {
  return category === "rings" ? "Ring size" : category === "bangles" ? "Bangle size" : "Size";
}
