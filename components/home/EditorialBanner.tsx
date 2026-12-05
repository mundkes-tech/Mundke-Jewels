import type { ProductImage } from "@/lib/types";
import Button from "../ui/Button";
import FadeIn from "../ui/FadeIn";
import ParallaxImage from "../ui/ParallaxImage";

export default function EditorialBanner({ image }: { image: ProductImage }) {
  return (
    <section
      aria-labelledby="bridal-title"
      className="relative isolate overflow-hidden bg-ink text-cream md:flex md:min-h-[92vh] md:items-center"
    >
      {/* Mobile: image stacked above the copy. md+: full-bleed image behind it. */}
      <div className="relative h-[62svh] md:absolute md:inset-0 md:-z-10 md:h-auto">
        <ParallaxImage
          image={image}
          strength={8}
          imageClassName="object-cover object-[55%_20%] md:object-[center_24%]"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent md:hidden" />
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-ink/85 via-ink/40 to-transparent md:block" />
      </div>

      <div className="container-luxe relative -mt-16 pb-20 md:mt-0 md:py-0">
        <div className="max-w-xl">
          <FadeIn>
            <p className="eyebrow flex items-center gap-4 text-gold-soft">
              <span aria-hidden className="h-px w-10 bg-current" />
              Collection · 2026
            </p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <h2 id="bridal-title" className="mt-8 text-[3.25rem] leading-[1] md:text-7xl lg:text-[6.5rem]">
              The <em className="text-gold-soft">Bridal</em>
              <br />
              Edit
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="mt-8 max-w-md text-[0.95rem] leading-relaxed text-cream/75 md:text-base">
              Kundan chokers, temple necklaces and polki jhumkas, made for the day you will remember
              forever and the daughter who will wear them next.
            </p>
          </FadeIn>
          <FadeIn delay={0.3} className="mt-11 flex flex-wrap items-center gap-x-10 gap-y-6">
            <Button href="/bridal" tone="light" variant="outline">
              Discover the Edit
            </Button>
            <Button href="/contact" variant="text" tone="light">
              Book a bridal consultation
            </Button>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
