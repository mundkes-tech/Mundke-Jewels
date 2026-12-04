import Image from "next/image";
import Button from "@/components/Button";
import FadeIn from "@/components/FadeIn";
import ParallaxImage from "@/components/ParallaxImage";
import { img } from "@/lib/images";
import { pageMetadata } from "@/lib/site";
import type { ProductImage } from "@/lib/types";

export const metadata = pageMetadata({
  title: "Our Story",
  description:
    "Since 1987, three generations of the Mundke family and our karigars have made fine jewellery on Laxmi Road, Pune: BIS hallmarked gold, IGI certified diamonds, honest pricing.",
  path: "/about",
});

const images = {
  opening: img("1617627143750-d86bc21e42bb", "A woman in a silk saree wearing a gold temple choker and bangles"),
  craft: img("1601121141418-c1caa10a2a0b", "A domed gold temple pendant set with rubies, resting on black velvet"),
  detail: img("1583292650898-7d22cd27ca6f", "Wrists stacked with hand-finished gold bangles and a sculpted cuff"),
};

const CRAFTS = [
  { name: "Kundan", body: "Uncut stones set in layers of pure gold foil, the way it was done in royal workshops." },
  { name: "Temple work", body: "Deities and lotus motifs chased by hand, after the jewellery of South Indian shrines." },
  { name: "Filigree", body: "Gold drawn finer than thread and coiled into lace, a craft our eldest karigar has practised for 40 years." },
  { name: "Polki & pavé", body: "From flat-cut heirloom diamonds to fine modern pavé, each stone set under the loupe." },
];

const VALUES = [
  {
    title: "Honest gold",
    body: "Every piece is BIS hallmarked with a HUID code, and every bill shows gross weight, net weight, stone value and making charge, line by line.",
  },
  {
    title: "Made by hand, here",
    body: "Our twenty-two karigars work in the atelier above the shop. We know every hand that has touched your piece.",
  },
  {
    title: "Made to be inherited",
    body: "Lifetime exchange at the prevailing gold rate, free cleaning once a year, and repairs for as long as the family keeps it.",
  },
];

const TIMELINE = [
  { year: "1987", text: "Vasant Mundke opens a single-counter shop on Laxmi Road with two karigars and a borrowed safe." },
  { year: "1996", text: "The first Mundke bridal collection: kundan and temple sets for Pune’s wedding season." },
  { year: "2004", text: "The atelier moves upstairs; the workshop grows to twelve karigars and our first diamond setter." },
  { year: "2013", text: "Daughter Anjali Mundke joins after training in design, and introduces made-to-order commissions." },
  { year: "2021", text: "Every piece now carries a BIS HUID hallmark; diamonds above 0.30 ct ship with IGI reports." },
  { year: "2026", text: "Mundke Jewels opens online, bringing the atelier to every pin code in India." },
];

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p className={`eyebrow flex items-center gap-4 ${light ? "text-gold-soft" : "text-gold"}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-70" />
      {children}
    </p>
  );
}

function Photo({ image, sizes, className = "", preload = false }: { image: ProductImage; sizes: string; className?: string; preload?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-ivory ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        placeholder="blur"
        blurDataURL={image.blurDataURL}
        className="object-cover"
      />
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      {/* Opening */}
      <section className="container-luxe pb-24 pt-[calc(var(--header-h)+3.5rem)] md:pb-32 md:pt-[calc(var(--header-h)+5rem)]">
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-6">
            <FadeIn>
              <Eyebrow>Our story · Since 1987</Eyebrow>
            </FadeIn>
            <FadeIn delay={0.08}>
              <h1 className="mt-7 text-[2.75rem] leading-[1.05] md:text-6xl lg:text-[4.25rem]">
                Three generations, <em className="text-maroon">one street</em>
              </h1>
            </FadeIn>
            <FadeIn delay={0.16} className="mt-8 max-w-[52ch] space-y-5 text-[0.95rem] leading-relaxed text-muted md:text-base">
              <p>
                In 1987 Vasant Mundke rented a narrow shopfront on Laxmi Road, Pune&rsquo;s old street of goldsmiths, with two
                karigars, a weighing scale he trusted and a simple promise: the gold you buy from us is exactly what we say it is.
              </p>
              <p>
                Nearly four decades later the shop is still on the same street, still run by the family, and still makes almost
                everything it sells in the workshop upstairs. Brides who bought their sets from Vasant now bring their daughters.
              </p>
            </FadeIn>
          </div>
          <FadeIn delay={0.1} className="lg:col-span-5 lg:col-start-8">
            <Photo image={images.opening} preload sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5]" />
          </FadeIn>
        </div>
      </section>

      {/* Craftsmanship */}
      <section id="craftsmanship" aria-labelledby="craft-title" className="scroll-mt-[var(--nav-h)] bg-ink text-cream">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[44rem]">
            <ParallaxImage image={images.craft} sizes="(min-width: 1024px) 50vw, 100vw" strength={6} />
          </div>
          <div className="container-luxe py-20 md:py-28 lg:px-16 xl:px-24">
            <FadeIn>
              <Eyebrow light>Craftsmanship</Eyebrow>
              <h2 id="craft-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
                The hands of our <em className="text-gold-soft">karigars</em>
              </h2>
              <p className="mt-6 max-w-[48ch] text-[0.95rem] leading-relaxed text-cream/70">
                Twenty-two master craftsmen, some from families who have worked gold for five generations, shape every piece by hand.
                A single bridal necklace can pass through eight pairs of hands over six weeks.
              </p>
            </FadeIn>
            <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {CRAFTS.map((c, i) => (
                <FadeIn key={c.name} delay={0.06 * i} className="border-t border-gold-soft/30 pt-5">
                  <dt className="font-serif text-xl">{c.name}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-cream/65">{c.body}</dd>
                </FadeIn>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Certification */}
      <section id="certification" aria-labelledby="cert-title" className="container-luxe scroll-mt-[var(--nav-h)] py-24 md:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-x-12">
          <FadeIn className="order-2 lg:order-1 lg:col-span-5">
            <Photo image={images.detail} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[5/4]" />
          </FadeIn>
          <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
            <FadeIn>
              <Eyebrow>Hallmarking & certification</Eyebrow>
              <h2 id="cert-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
                Purity you can <em className="text-maroon">verify</em>
              </h2>
            </FadeIn>
            <FadeIn delay={0.1} className="mt-8 grid gap-8 sm:grid-cols-2">
              <div className="border-t border-line pt-5">
                <p className="font-serif text-xl">BIS HUID hallmark</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Each piece of gold is tested and stamped at a Bureau of Indian Standards centre with a unique six-digit code you can
                  check in the BIS CARE app.
                </p>
              </div>
              <div className="border-t border-line pt-5">
                <p className="font-serif text-xl">IGI-certified diamonds</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Natural, conflict-free diamonds; stones of 0.30 ct and above come with an IGI or GIA report graded for cut, colour
                  and clarity.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="border-y border-line bg-ivory/50 py-24 md:py-32">
        <div className="container-luxe">
          <FadeIn className="flex flex-col items-center text-center">
            <Eyebrow>What we hold to</Eyebrow>
            <h2 id="values-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
              Our <em className="text-maroon">values</em>
            </h2>
          </FadeIn>
          <ul className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
            {VALUES.map((v, i) => (
              <FadeIn as="li" key={v.title} delay={i * 0.08} className="text-center">
                <span aria-hidden className="mx-auto block h-px w-10 bg-gold" />
                <h3 className="mt-7 font-serif text-2xl">{v.title}</h3>
                <p className="mx-auto mt-4 max-w-[34ch] text-[0.95rem] leading-relaxed text-muted">{v.body}</p>
              </FadeIn>
            ))}
          </ul>
        </div>
      </section>

      {/* Timeline */}
      <section aria-labelledby="timeline-title" className="container-luxe py-24 md:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-12">
          <FadeIn className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
              <Eyebrow>1987 → today</Eyebrow>
              <h2 id="timeline-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
                A family <em className="text-maroon">timeline</em>
              </h2>
            </div>
          </FadeIn>
          <ol className="relative border-l border-gold/40 lg:col-span-7 lg:col-start-6">
            {TIMELINE.map((t, i) => (
              <FadeIn as="li" key={t.year} delay={i * 0.04} y={16} className="relative pb-12 pl-8 last:pb-0 md:pl-12">
                <span aria-hidden className="absolute -left-[4.5px] top-3 size-2 rotate-45 bg-gold" />
                <p className="font-serif text-[2rem] leading-none text-maroon md:text-[2.5rem]">{t.year}</p>
                <p className="mt-3 max-w-[52ch] text-[0.95rem] leading-relaxed text-muted">{t.text}</p>
              </FadeIn>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing */}
      <section className="bg-ink py-24 text-center text-cream md:py-32">
        <FadeIn className="container-luxe flex flex-col items-center">
          <span aria-hidden className="h-px w-12 bg-gold-soft" />
          <h2 className="mt-9 max-w-[18ch] text-[2.25rem] leading-[1.1] md:text-5xl lg:text-[3.5rem]">
            Come and meet the <em className="text-gold-soft">family</em>
          </h2>
          <p className="mt-6 max-w-[46ch] text-[0.95rem] leading-relaxed text-cream/70">
            Visit us on Laxmi Road, watch the karigars at work, and see the collection in person.
          </p>
          <div className="mt-11 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <Button href="/contact" tone="light">
              Book a visit
            </Button>
            <Button href="/shop" variant="outline" tone="light">
              Explore the collection
            </Button>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
