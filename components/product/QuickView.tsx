"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatPrice } from "@/lib/format";
import { EASE_LUXE } from "@/lib/motion";
import { sizeLabelFor, whatsappHref } from "@/lib/product-info";
import { useIsClient } from "@/lib/use-is-client";
import { useModal } from "@/lib/use-modal";
import type { CatalogItem } from "@/lib/types";
import ProductPurchase from "./ProductPurchase";

interface QuickViewProps {
  product: CatalogItem | null;
  onClose: () => void;
}

/**
 * The refined modal opened from a ProductCard's "Quick view" bar: the two
 * grid photos as a small gallery, then <ProductPurchase> wholesale for
 * price, size, metal and "Add to Cart" — the same cart logic and validation
 * as the product page, never duplicated. Same focus trap / Escape /
 * scroll-lock as the mini cart (lib/use-modal.ts).
 */
export default function QuickView({ product, onClose }: QuickViewProps) {
  const isClient = useIsClient();
  const reduce = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const open = product !== null;

  useModal(open, onClose, panelRef, closeRef);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence onExitComplete={() => setActive(0)}>
      {product && (
        <div className="fixed inset-0 z-[72] overflow-y-auto">
          <motion.div
            aria-hidden
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.5 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative mx-auto my-6 flex w-[min(92vw,56rem)] flex-col bg-cream text-charcoal outline-none md:my-12 md:grid md:grid-cols-2"
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 12 }}
            transition={{ duration: reduce ? 0 : 0.55, ease: EASE_LUXE }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-10 grid size-11 place-items-center bg-cream/85 text-charcoal transition-colors hover:text-gold md:right-4 md:top-4"
            >
              <X aria-hidden strokeWidth={1} className="size-5" />
            </button>

            {/* Gallery: the two grid photos, a thumbnail swaps the main image. */}
            <div className="relative aspect-[4/5] shrink-0 bg-ivory">
              <Image
                key={product.images[active].src}
                src={product.images[active].src}
                alt={product.images[active].alt}
                fill
                sizes="(min-width: 768px) 28rem, 92vw"
                placeholder={product.images[active].blurDataURL ? "blur" : "empty"}
                blurDataURL={product.images[active].blurDataURL}
                className="object-cover mix-blend-multiply [filter:saturate(1.05)_sepia(0.06)]"
              />
              {product.images.length > 1 && (
                <div className="absolute bottom-4 left-4 flex gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Photo ${i + 1} of ${product.images.length}`}
                      aria-pressed={active === i}
                      className={`relative size-11 overflow-hidden ring-1 ring-inset transition-colors ${
                        active === i ? "ring-gold" : "ring-cream/70"
                      }`}
                    >
                      <Image src={img.src} alt="" fill sizes="44px" className="object-cover mix-blend-multiply" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-6 p-7 md:overflow-y-auto md:p-10">
              <div>
                <p className="eyebrow text-[0.6rem] tracking-[0.24em] text-muted">{product.metal}</p>
                <h2 id={titleId} className="mt-2 font-serif text-2xl leading-tight md:text-[1.7rem]">
                  <Link href={`/product/${product.slug}`} className="link-underline [--underline-color:var(--color-gold)]">
                    {product.name}
                  </Link>
                </h2>
                <p className="mt-3 text-lg tabular-nums tracking-wide text-charcoal/85">{formatPrice(product.price)}</p>
              </div>

              <ProductPurchase
                productId={product.id}
                productName={product.name}
                sizes={product.sizes}
                sizeLabel={sizeLabelFor(product)}
                metalOptions={product.metalOptions}
                whatsappHref={whatsappHref(product, formatPrice(product.price))}
              />

              <Link
                href={`/product/${product.slug}`}
                className="eyebrow link-underline self-start text-[0.6rem] text-muted [--underline-color:var(--color-gold)]"
              >
                View full details
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
