import FadeIn from "../ui/FadeIn";
import Button from "../ui/Button";

export default function BrandStatement() {
  return (
    <section id="story" aria-labelledby="story-title" className="container-luxe py-28 md:py-40 lg:py-48">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <FadeIn>
          <p className="eyebrow flex items-center gap-4 text-gold-ink">
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            Our Maison
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          </p>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h2
            id="story-title"
            className="mt-10 text-[2rem] leading-[1.3] text-charcoal sm:text-4xl md:text-5xl md:leading-[1.25] lg:text-[3.6rem] lg:leading-[1.22]"
          >
            For three generations, the Mundke family has believed that fine jewellery is never simply
            worn. <em className="text-maroon">It is kept, remembered</em> and, one day, passed on.
          </h2>
        </FadeIn>

        <FadeIn delay={0.2} className="mt-14 w-full max-w-xs">
          <div className="hairline" />
        </FadeIn>

        <FadeIn delay={0.3}>
          <p className="mt-10 max-w-xl text-[0.95rem] leading-loose text-muted">
            Every piece begins at our atelier on Laxmi Road, where each design is drawn, cast and
            finished by hand, then hallmarked and certified before it ever reaches you.
          </p>
        </FadeIn>

        <FadeIn delay={0.4} className="mt-10">
          <Button href="/about#craftsmanship" variant="text">
            Discover our craft
          </Button>
        </FadeIn>
      </div>
    </section>
  );
}
