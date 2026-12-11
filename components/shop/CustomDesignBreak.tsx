import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { img } from "@/lib/images";

/** Reuses the custom-design page's own hero photo, already in the catalogue. */
const PHOTO = img("1611107683227-e9060eccd846", "A hand-finished gold bangle set with fine filigree detailing");

/**
 * The second, smaller editorial break (after the 14th card of the unfiltered
 * grid): a compact link to /custom-design, half the height of the Bridal
 * Edit banner above it.
 */
export default function CustomDesignBreak() {
  return (
    <Link href="/custom-design" className="group grid overflow-hidden bg-ink text-cream md:h-[210px] md:grid-cols-[1fr_1.35fr]">
      <div className="flex flex-col items-center justify-center px-8 py-10 text-center md:items-start md:px-12 md:text-left">
        <p className="eyebrow flex items-center gap-4 text-[0.6rem] text-gold-soft">
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          Bespoke
        </p>
        <h2 className="mt-4 font-serif text-[1.6rem] leading-[1.15] md:text-[1.9rem]">
          Can&rsquo;t find <em className="text-gold-soft">your</em> piece?
        </h2>
        <span className="eyebrow mt-6 inline-flex min-h-11 items-center gap-3 text-[0.62rem] text-cream">
          <span className="link-underline [--underline-color:var(--color-gold-soft)] group-hover:after:origin-left group-hover:after:scale-x-100">
            Request a custom design
          </span>
          <ArrowRight
            aria-hidden
            strokeWidth={1}
            className="size-4 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:translate-x-1"
          />
        </span>
      </div>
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
        <div aria-hidden className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-ink/50 max-md:bg-gradient-to-t" />
      </div>
    </Link>
  );
}
