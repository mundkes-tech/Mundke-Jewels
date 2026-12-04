"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Expand } from "lucide-react";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { EASE_LUXE } from "@/lib/motion";
import type { ProductImage } from "@/lib/types";
import Lightbox from "./Lightbox";

interface ProductGalleryProps {
  images: readonly ProductImage[];
  name: string;
}

const ZOOM = 1.8;

/** Main image with thumbnails, cursor-follow zoom on desktop and a full-screen lightbox. */
export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const current = images[index];

  // The page stays mounted (hidden) after navigating away: never come back to an open lightbox.
  useLayoutEffect(() => () => setLightboxOpen(false), []);

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-5">
      {/* Thumbnails */}
      <ul className="flex gap-3 lg:w-20 lg:shrink-0 lg:flex-col" aria-label="Product images">
        {images.map((image, i) => (
          <li key={image.src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-current={i === index}
              className={`relative block aspect-[4/5] w-16 overflow-hidden bg-ivory transition-opacity duration-500 lg:w-20 ${
                i === index ? "opacity-100 outline outline-1 outline-offset-2 outline-gold" : "opacity-55 hover:opacity-90"
              }`}
            >
              <Image
                src={image.src}
                alt=""
                fill
                sizes="80px"
                placeholder={image.blurDataURL ? "blur" : "empty"}
                blurDataURL={image.blurDataURL}
                className="object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {/* Main image */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setLightboxOpen(true)}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        aria-label={`Open ${name} in full screen`}
        className="group relative block aspect-[4/5] w-full flex-1 cursor-zoom-in overflow-hidden bg-ivory"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={current.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              preload={index === 0}
              quality={85}
              sizes="(min-width: 1024px) 52vw, 100vw"
              placeholder={current.blurDataURL ? "blur" : "empty"}
              blurDataURL={current.blurDataURL}
              className="object-cover transition-transform duration-700 ease-[var(--ease-luxe)]"
              style={{
                transform: zoom ? `scale(${ZOOM})` : "scale(1)",
                transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center",
              }}
            />
          </motion.div>
        </AnimatePresence>
        <span
          aria-hidden
          className="absolute bottom-4 right-4 grid size-11 place-items-center bg-cream/85 text-charcoal backdrop-blur-sm transition-opacity duration-500 lg:opacity-0 lg:group-hover:opacity-100"
        >
          <Expand strokeWidth={1.1} className="size-4" />
        </span>
      </button>

      <Lightbox
        open={lightboxOpen}
        images={images}
        index={index}
        name={name}
        onIndexChange={setIndex}
        onClose={() => {
          setLightboxOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }}
      />
    </div>
  );
}
