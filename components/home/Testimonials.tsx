import FadeIn from "../ui/FadeIn";

const testimonials = [
  {
    quote:
      "My mother bought her wedding set at Mundke in 1991. Thirty-three years later I wore it beside my own temple necklace from them. Same warmth, same unmistakable finish.",
    name: "Aditi Kulkarni",
    detail: "Bride, Pune",
  },
  {
    quote:
      "They walked me through every stone of the solitaire, certificate in hand, with no pressure at all. The ring is even more beautiful in daylight.",
    name: "Rohan Deshpande",
    detail: "Engagement ring, Mumbai",
  },
  {
    quote:
      "Quiet, considered and impossibly elegant. The herringbone chain hasn't left my neck since it arrived, beautifully packed and insured.",
    name: "Meera Iyer",
    detail: "Client since 2019, Bengaluru",
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="bg-ink text-cream">
      <div className="container-luxe py-24 md:py-36">
        <FadeIn className="mb-16 flex flex-col items-center text-center md:mb-24">
          <p className="eyebrow text-gold-soft">In Their Words</p>
          <h2 id="testimonials-title" className="mt-5 text-3xl md:text-[2.75rem]">
            Worn, loved, remembered
          </h2>
        </FadeIn>

        <ul className="grid gap-16 md:grid-cols-3 md:gap-0">
          {testimonials.map((t, i) => (
            <FadeIn
              as="li"
              key={t.name}
              delay={i * 0.15}
              className="flex flex-col items-center text-center md:border-l md:border-cream/10 md:px-10 md:first:border-l-0 lg:px-14"
            >
              <figure className="flex h-full flex-col items-center">
                <span aria-hidden className="font-serif text-6xl leading-none text-gold/80">
                  &ldquo;
                </span>
                <blockquote className="mt-2 flex-1 font-serif text-xl leading-relaxed text-cream/90 italic md:text-[1.35rem]">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-10">
                  <span aria-hidden className="mx-auto mb-5 block h-px w-8 bg-gold/70" />
                  <span className="eyebrow block text-[0.62rem] text-cream">{t.name}</span>
                  <span className="mt-2 block text-xs tracking-wide text-cream/50">{t.detail}</span>
                </figcaption>
              </figure>
            </FadeIn>
          ))}
        </ul>
      </div>
    </section>
  );
}
