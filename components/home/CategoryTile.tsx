import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

interface CategoryTileProps {
  category: Category;
  index?: number;
  sizes?: string;
}

/** Tall editorial tile: slow zoom on hover, tagline and CTA rise into view. */
export default function CategoryTile({
  category,
  index,
  sizes = "(min-width: 1024px) 24vw, 50vw",
}: CategoryTileProps) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group relative block aspect-[3/4.4] overflow-hidden bg-ink"
    >
      <Image
        src={category.image.src}
        alt={category.image.alt}
        fill
        sizes={sizes}
        placeholder={category.image.blurDataURL ? "blur" : "empty"}
        blurDataURL={category.image.blurDataURL}
        className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-luxe)] group-hover:scale-[1.07] motion-reduce:transition-none"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent transition-opacity duration-700 group-hover:opacity-90"
      />

      {index !== undefined && (
        <span className="eyebrow absolute left-5 top-5 text-[0.6rem] text-cream/80 md:left-7 md:top-7">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-cream md:p-7">
        <h3 className="font-serif text-2xl leading-none md:text-[2rem]">{category.name}</h3>
        <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-700 ease-[var(--ease-luxe)] lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr] lg:group-focus-visible:grid-rows-[1fr]">
          <div className="overflow-hidden">
            <p className="mt-3 text-sm text-cream/75">{category.tagline}</p>
            <span className="eyebrow mt-5 inline-flex items-center gap-3 text-[0.6rem] text-gold-soft">
              Discover
              <span aria-hidden className="h-px w-6 bg-current transition-all duration-700 group-hover:w-10" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
