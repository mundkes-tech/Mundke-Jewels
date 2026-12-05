import Button from "../ui/Button";

/** "Showing 4 of 16 pieces" with a thin gold line filled to the same proportion. */
export function ShowingCount({ shown, total }: { shown: number; total: number }) {
  const ratio = total > 0 ? Math.min(shown / total, 1) : 0;
  return (
    <div className="mx-auto mt-20 flex max-w-56 flex-col items-center gap-4 md:mt-24">
      <p className="eyebrow text-[0.58rem] tabular-nums tracking-[0.26em] text-muted">
        Showing {shown} of {total} {total === 1 ? "piece" : "pieces"}
      </p>
      <div
        role="progressbar"
        aria-label="Pieces shown"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={shown}
        className="relative h-px w-full bg-line"
      >
        <span className="absolute inset-y-0 left-0 bg-gold" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

/** The dark band that closes the page: a quiet way into bespoke work. */
export function CustomDesignBand() {
  return (
    <section aria-labelledby="shop-bespoke-title" className="bg-ink text-cream">
      <div className="hairline" />
      <div className="container-luxe flex flex-col items-center py-20 text-center md:py-28">
        <p className="eyebrow text-[0.6rem] text-gold-soft">Bespoke</p>
        <h2 id="shop-bespoke-title" className="mt-5 font-serif text-[2rem] leading-tight md:text-[2.75rem]">
          Can&rsquo;t find your <em className="text-gold-soft">piece</em>?
        </h2>
        <p className="mt-5 max-w-[46ch] text-[0.95rem] leading-relaxed text-cream/70">
          Our karigars will make it for you: tell us the occasion, the metal and the stone, and we will draw it.
        </p>
        <Button href="/custom-design" variant="outline" tone="light" className="mt-10">
          Request a custom design
        </Button>
      </div>
      <div className="container-luxe">
        <div className="h-px bg-cream/10" />
      </div>
    </section>
  );
}
