import { Suspense } from "react";
import Link from "next/link";
import type { Category } from "@/lib/types";
import { catalogueOrNull } from "@/lib/products";
import Button from "../ui/Button";
import FadeIn from "../ui/FadeIn";

interface ClosingBandProps {
  categories: Category[];
  count: number | Promise<number>;
}

/** Quiet closing band before the footer: a line, a sentence, "Shop all", the four category links and the live piece count. */
export default function ClosingBand({ categories, count }: ClosingBandProps) {
  return (
    <section aria-labelledby="closing-title" className="border-t border-line bg-ivory">
      <div className="container-luxe flex flex-col items-center py-24 text-center md:py-32">
        <FadeIn>
          <h2 id="closing-title" className="font-serif text-[2.25rem] leading-tight md:text-5xl lg:text-[3.5rem]">
            Explore the full <em className="text-maroon">collection</em>
          </h2>
        </FadeIn>
        <FadeIn delay={0.1} className="mt-6 max-w-md">
          <p className="text-[0.95rem] leading-relaxed text-muted">
            Necklaces, earrings, rings and bangles: hallmarked gold and certified diamonds, for every
            occasion.
          </p>
        </FadeIn>
        <FadeIn delay={0.2} className="mt-10">
          <Button href="/shop">Shop all</Button>
        </FadeIn>
        <FadeIn delay={0.3} className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/shop?category=${c.slug}`}
              className="eyebrow link-underline text-[0.62rem] text-charcoal [--underline-color:var(--color-gold)]"
            >
              {c.name}
            </Link>
          ))}
        </FadeIn>
        <div className="mt-10 min-h-4">
          <Suspense fallback={null}>
            <PieceCount count={count} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function PieceCount({ count }: { count: ClosingBandProps["count"] }) {
  const n = await catalogueOrNull(count, "closing band count");
  if (n == null) return null;
  return (
    <p className="eyebrow text-[0.6rem] tabular-nums tracking-[0.3em] text-gold-ink">
      {n} pieces, hallmarked and certified
    </p>
  );
}
