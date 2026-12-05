"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { EASE_LUXE } from "@/lib/motion";
import type { ProductImage } from "@/lib/types";
import { useIsClient } from "@/lib/use-is-client";

interface LightboxProps {
  open: boolean;
  images: readonly ProductImage[];
  index: number;
  name: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** Full-screen image viewer: arrows, swipe, Escape to close. */
export default function Lightbox({ open, images, index, name, onIndexChange, onClose }: LightboxProps) {
  const isClient = useIsClient();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const count = images.length;
  const go = (delta: number) => onIndexChange((index + delta + count) % count);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        // Keep focus inside the viewer: cycle through its buttons.
        const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? [])];
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement as HTMLElement);
        items[e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length].focus();
      } else if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndexChange((index + 1) % count);
      else if (e.key === "ArrowLeft") onIndexChange((index - 1 + count) % count);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, index, count, onClose, onIndexChange]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };

  if (!isClient) return null;
  const image = images[index];

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${name}, image ${index + 1} of ${count}`}
          className="fixed inset-0 z-[80] flex flex-col bg-ink text-cream"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: EASE_LUXE }}
        >
          <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between px-5 md:px-10">
            <p className="eyebrow text-[0.6rem] text-cream/70">
              <span className="text-gold-soft">{String(index + 1).padStart(2, "0")}</span> /{" "}
              {String(count).padStart(2, "0")}
              <span className="ml-5 hidden normal-case tracking-normal text-cream/60 sm:inline">{name}</span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close full-screen view"
              className="-mr-3 grid size-12 place-items-center text-cream/80 transition-colors hover:text-gold-soft"
            >
              <X aria-hidden strokeWidth={1} className="size-6" />
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={image.src}
                className="absolute inset-0 px-4 pb-6 md:px-24 md:pb-10"
                drag={count > 1 && !reduce ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={onDragEnd}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.6, ease: EASE_LUXE }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    quality={85}
                    // Same sizes + quality as the gallery's main image, so the browser
                    // reuses the file it already downloaded and the lightbox opens instantly.
                    sizes="(min-width: 1024px) 52vw, 100vw"
                    loading="eager"
                    draggable={false}
                    className="select-none object-contain"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center text-cream/70 transition-colors hover:text-gold-soft md:left-8"
                >
                  <ChevronLeft aria-hidden strokeWidth={0.9} className="size-8" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center text-cream/70 transition-colors hover:text-gold-soft md:right-8"
                >
                  <ChevronRight aria-hidden strokeWidth={0.9} className="size-8" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
