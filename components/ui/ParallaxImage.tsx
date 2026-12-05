"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Image from "next/image";
import { useRef } from "react";
import type { ProductImage } from "@/lib/types";

interface ParallaxImageProps {
  image: ProductImage;
  sizes?: string;
  /** How far (in %) the image drifts across the scroll range. */
  strength?: number;
  className?: string;
  imageClassName?: string;
  /** Above the fold (a page's opening image): preload it, as it is the LCP element. */
  preload?: boolean;
}

/** A cover image that drifts gently as its container moves through the viewport. */
export default function ParallaxImage({
  image,
  sizes = "100vw",
  strength = 10,
  className = "",
  imageClassName = "object-cover",
  preload = false,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`-${strength}%`, `${strength}%`]);

  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="absolute -inset-y-[12%] inset-x-0">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={preload ? "eager" : undefined}
          placeholder={image.blurDataURL ? "blur" : "empty"}
          blurDataURL={image.blurDataURL}
          className={imageClassName}
        />
      </motion.div>
    </div>
  );
}
