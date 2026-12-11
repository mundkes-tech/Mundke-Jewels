import Button from "../ui/Button";
import FadeIn from "../ui/FadeIn";

const STEPS = ["Consult", "Design", "Craft", "Deliver"];

/**
 * Full-bleed dark band with a gold hairline: a short sentence about designing
 * a piece together, and the four-step process as a thin horizontal timeline.
 */
export default function CustomDesignBand() {
  return (
    <section aria-labelledby="custom-design-title" className="bg-ink text-cream">
      <div className="hairline" />
      <div className="container-luxe grid gap-14 py-24 md:grid-cols-2 md:items-center md:gap-16 md:py-32">
        <FadeIn>
          <p className="eyebrow flex items-center gap-4 text-gold-soft">
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            Bespoke
          </p>
          <h2 id="custom-design-title" className="mt-5 font-serif text-[2.1rem] leading-tight md:text-[2.75rem]">
            Design a piece <em className="text-gold-soft">together</em>
          </h2>
          <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-cream/75">
            Bring a sketch, a stone or just an idea: our karigars will work with you to design and
            craft a piece that is entirely your own.
          </p>
          <Button href="/custom-design" variant="outline" tone="light" className="mt-10">
            Request a custom design
          </Button>
        </FadeIn>

        <FadeIn delay={0.15}>
          <ol className="relative flex justify-between gap-2">
            <span aria-hidden className="absolute left-0 right-0 top-[5px] h-px bg-cream/20" />
            {STEPS.map((step, i) => (
              <li key={step} className="relative flex flex-1 flex-col items-center gap-4 text-center">
                <span aria-hidden className="relative z-10 size-[11px] rounded-full bg-gold" />
                <span className="flex flex-col items-center gap-1.5">
                  <span className="eyebrow text-[0.58rem] text-cream/60">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-[0.95rem] text-cream md:text-base">{step}</span>
                </span>
              </li>
            ))}
          </ol>
        </FadeIn>
      </div>
    </section>
  );
}
