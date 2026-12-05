"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { EASE_LUXE } from "@/lib/motion";
import { useStore } from "../store/StoreProvider";

interface ProductPurchaseProps {
  productId: string;
  productName: string;
  sizes?: string[];
  sizeLabel?: string;
  metalOptions?: string[];
  whatsappHref: string;
  /** Units in stock: "Only X left" at 3 or fewer, "Sold out" (button disabled) at 0. */
  stock?: number;
}

const LOW_STOCK = 3;

/**
 * Variant pills + Add to Cart / wishlist. Adding opens the mini cart; a size
 * must be chosen first when the piece has sizes.
 */
export default function ProductPurchase({
  productId,
  productName,
  sizes,
  sizeLabel = "Size",
  metalOptions,
  whatsappHref,
  stock,
}: ProductPurchaseProps) {
  const soldOut = stock !== undefined && stock <= 0;
  const lowStock = stock !== undefined && stock > 0 && stock <= LOW_STOCK;
  const store = useStore();
  const saved = store.wishlistIds.has(productId);
  const [metal, setMetal] = useState(metalOptions?.[0]);
  const [size, setSize] = useState<string>();
  const [sizeError, setSizeError] = useState(false);
  const sizeGroupRef = useRef<HTMLDivElement>(null);
  const errorId = useId();

  const addToCart = () => {
    if (soldOut) return;
    if (sizes?.length && !size) {
      setSizeError(true);
      sizeGroupRef.current?.querySelector("button")?.focus();
      return;
    }
    const item = store.getItem(productId);
    if (item) store.addToCart(item, { size, metal });
  };

  const onToggleWishlist = () => {
    const item = store.getItem(productId);
    if (item) store.toggleWishlist(item);
  };

  return (
    <div className="flex flex-col gap-8">
      {metalOptions && metalOptions.length > 1 && (
        <PillGroup label="Metal" value={metal} options={metalOptions} onChange={setMetal} />
      )}

      {sizes && sizes.length > 0 && (
        <div ref={sizeGroupRef}>
          <PillGroup
            label={sizeLabel}
            value={size}
            options={sizes}
            onChange={(v) => {
              setSize(v);
              setSizeError(false);
            }}
            describedBy={sizeError ? errorId : undefined}
            aside={
              <Link href="/faq#sizing" className="link-underline -my-3 inline-flex min-h-11 items-center text-xs tracking-wide text-muted">
                Size guide
              </Link>
            }
          />
          <AnimatePresence>
            {sizeError && (
              <motion.p
                id={errorId}
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE_LUXE }}
                className="mt-3 text-sm italic text-maroon"
              >
                Please select a size to continue.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {lowStock && (
        <p className="-mb-3 flex items-center gap-3 text-sm italic text-maroon">
          <span aria-hidden className="h-px w-6 bg-gold" />
          Only {stock} left
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={addToCart}
          disabled={soldOut}
          className="eyebrow h-14 flex-1 bg-maroon text-cream transition-colors duration-700 ease-[var(--ease-luxe)] hover:bg-maroon-deep disabled:cursor-not-allowed disabled:bg-transparent disabled:text-charcoal/55 disabled:ring-1 disabled:ring-inset disabled:ring-charcoal/20"
        >
          {soldOut ? "Sold out" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
          className="grid size-14 shrink-0 place-items-center border border-charcoal/25 transition-colors duration-500 hover:border-gold hover:text-gold"
        >
          <Heart
            aria-hidden
            strokeWidth={1.1}
            className={`size-5 transition-all duration-500 ease-[var(--ease-luxe)] ${
              saved ? "scale-110 fill-gold text-gold-ink" : "fill-transparent"
            }`}
          />
        </button>
      </div>

      {soldOut && (
        <p className="-mt-3 text-sm leading-relaxed text-muted">
          This piece has found its owners for now. Our karigars can make it to order:{" "}
          <Link href="/custom-design" className="link-underline text-charcoal [--underline-color:var(--color-gold)]">
            enquire about a commission
          </Link>
          .
        </p>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="group/wa -mt-2 flex min-h-11 items-center gap-3 self-start text-sm tracking-wide text-charcoal/80"
      >
        <WhatsAppIcon className="size-[18px] text-gold-ink" />
        <span className="link-underline [--underline-color:var(--color-gold)]">Enquire on WhatsApp</span>
      </a>

    </div>
  );
}

function PillGroup({
  label,
  value,
  options,
  onChange,
  describedBy,
  aside,
}: {
  label: string;
  value: string | undefined;
  options: string[];
  onChange: (value: string) => void;
  describedBy?: string;
  aside?: ReactNode;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} aria-describedby={describedBy}>
      <div className="mb-4 flex items-baseline justify-between">
        <p id={id} className="eyebrow text-[0.6rem] text-charcoal/70">
          {label}
          {value && <span className="ml-3 normal-case tracking-normal text-gold-ink">{value}</span>}
        </p>
        {aside}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = o === value;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(o)}
              className={`min-h-11 min-w-11 rounded-full border px-4 text-sm tabular-nums transition-colors duration-500 ${
                selected
                  ? "border-charcoal bg-charcoal text-cream"
                  : "border-line text-charcoal/80 hover:border-charcoal/50"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={1.2}>
      <path d="M3.5 20.5 4.8 16A8.5 8.5 0 1 1 8 19.2z" strokeLinejoin="round" />
      <path
        d="M9.2 8.6c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1.4 1.8 2.6 2.3.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .5-.3 1.3-1 1.6-.6.3-1.6.4-3.4-.4-2.1-1-3.5-3-3.7-3.4-.3-.5-.8-1.5-.6-2.6.1-.5.4-.9.6-1.1z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
