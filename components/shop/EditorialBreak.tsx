import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { img } from "@/lib/images";

/** The moody temple shot lives here, not in the grid (grid photos are light and neutral). */
const PHOTO = img(
  "1601121141461-9d6647bca1ed",
  "A gold temple necklace with rubies and matching jhumkas on black velvet",
);

/**
 * Full-width banner after the 8th card of the unfiltered shop: dark image one
 * side, ivory-on-charcoal copy the other; stacked on phones. The whole banner
 * is one link to /bridal.
 */
export default function EditorialBreak() {
  return (
    <Link
      href="/bridal"
      className="group grid overflow-hidden bg-ink text-cream md:h-[360px] md:grid-cols-[1.35fr_1fr]"
    >
      <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:h-full">
        <Image
          src={PHOTO.src}
          alt={PHOTO.alt}
          fill
          sizes="(min-width: 768px) 55vw, 100vw"
          placeholder="blur"
          blurDataURL={PHOTO.blurDataURL}
          className="object-cover transition-transform duration-[2200ms] ease-[var(--ease-luxe)] group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-ink/50 max-md:bg-gradient-to-b" />
      </div>

      <div className="flex flex-col items-center justify-center px-8 py-12 text-center md:items-start md:px-12 md:text-left lg:px-16">
        <p className="eyebrow flex items-center gap-4 text-[0.6rem] text-gold-soft">
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          The Bridal Edit
        </p>
        <h2 className="mt-5 font-serif text-[1.9rem] leading-[1.15] md:text-[2.4rem]">
          Heirlooms for the <em className="text-gold-soft">first</em> day
        </h2>
        <p className="mt-4 max-w-[34ch] text-[0.92rem] leading-relaxed text-cream/70">
          Temple gold, kundan and polki, made to be worn once and kept for generations.
        </p>
        <span className="eyebrow mt-8 inline-flex min-h-11 items-center gap-3 text-[0.62rem] text-cream">
          <span className="link-underline [--underline-color:var(--color-gold-soft)] group-hover:after:origin-left group-hover:after:scale-x-100">
            Discover
          </span>
          <ArrowRight
            aria-hidden
            strokeWidth={1}
            className="size-4 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}
