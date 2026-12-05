import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/ui/Button";
import FadeIn from "@/components/ui/FadeIn";
import { categories } from "@/lib/categories";
import { shopHref } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "The page you were looking for could not be found. Explore the Mundke Jewels collection of hallmarked gold, certified diamonds and bridal jewellery.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="container-luxe flex min-h-[100svh] flex-col items-center justify-center pb-24 pt-[calc(var(--header-h)+4rem)] text-center">
      <FadeIn>
        <p className="font-serif text-[6.5rem] italic leading-none text-gold/80 md:text-[9rem]" aria-hidden>
          404
        </p>
      </FadeIn>
      <FadeIn delay={0.08}>
        <p className="eyebrow mt-6 flex items-center justify-center gap-4 text-gold-ink">
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          Page not found
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
        </p>
        <h1 className="mt-7 max-w-[16ch] text-[2.5rem] leading-[1.08] md:text-6xl">
          This piece has <em className="text-maroon">slipped away</em>
        </h1>
      </FadeIn>
      <FadeIn delay={0.16}>
        <p className="mx-auto mt-7 max-w-[44ch] leading-relaxed text-muted">
          The page you were looking for may have moved, or perhaps it was never made. Search the collection, or begin again
          from one of our houses.
        </p>
      </FadeIn>

      <FadeIn delay={0.24} className="mt-10 w-full max-w-md">
        <form action="/shop" role="search" className="flex items-center gap-3 border-b border-charcoal/25 transition-colors duration-500 focus-within:border-gold">
          <Search aria-hidden strokeWidth={1} className="size-5 shrink-0 text-gold-ink" />
          <label htmlFor="nf-q" className="sr-only">
            Search the collection
          </label>
          <input
            id="nf-q"
            name="q"
            type="search"
            placeholder="Search kundan, solitaire, jhumka…"
            className="h-12 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted/60 focus:outline-none md:text-[0.95rem]"
          />
          <button type="submit" className="eyebrow min-h-11 text-[0.6rem] text-charcoal">
            Search
          </button>
        </form>
      </FadeIn>

      <FadeIn delay={0.3}>
        <ul className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={shopHref({ category: c.slug, sort: "featured" })}
                className="link-underline inline-flex min-h-11 items-center font-serif text-lg [--underline-color:var(--color-gold)]"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </FadeIn>

      <FadeIn delay={0.36} className="mt-12 flex flex-col items-center gap-5 sm:flex-row sm:gap-10">
        <Button href="/">Return home</Button>
        <Button href="/contact" variant="text">
          <span className="link-underline [--underline-color:var(--color-gold)]">Ask our concierge</span>
        </Button>
      </FadeIn>
    </section>
  );
}
