import Image from "next/image";
import FadeIn from "@/components/FadeIn";
import CustomDesignForm from "@/components/forms/CustomDesignForm";
import { img } from "@/lib/images";
import { CONTACT, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Custom Design: Create Your Own Piece",
  description:
    "Commission a one-of-a-kind piece from the Mundke atelier in Pune: consult with our designers, approve a hand sketch and 3D render, and receive it hallmarked in 4 to 8 weeks.",
  path: "/custom-design",
});

const heroImage = img("1611107683227-e9060eccd846", "A hand-finished gold bangle set with fine filigree detailing");
const detailImage = img("1543294001-f7cd5d7fb516", "Stacked gold and diamond rings resting on white silk");

const STEPS = [
  {
    title: "Consult",
    time: "Week 1",
    body: "Sit with a designer at Laxmi Road or by video. Share the occasion, the story, a family heirloom to remodel, and a budget you are comfortable with.",
  },
  {
    title: "Design",
    time: "Weeks 1–2",
    body: "We draw by hand first, then refine a 3D render with exact stone sizes, gold weight and a firm quote. Nothing is made until you approve it.",
  },
  {
    title: "Craft",
    time: "Weeks 3–7",
    body: "Our karigars cast, set and polish your piece in the atelier upstairs. We send photographs at the wax, setting and finishing stages.",
  },
  {
    title: "Deliver",
    time: "Week 8",
    body: "BIS hallmarked, with IGI certificates for diamonds, presented in our keepsake box: collected in person or delivered insured to your door.",
  },
] as const;

export default function CustomDesignPage() {
  return (
    <>
      {/* Opening: copy left, image right (image first on phones, beneath the header). */}
      <section className="pt-[var(--header-h)]">
        <div className="grid lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-2">
          <div className="relative aspect-[4/5] max-h-[70svh] w-full overflow-hidden bg-ivory sm:aspect-[16/10] lg:order-2 lg:aspect-auto lg:max-h-none">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              fill
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              placeholder="blur"
              blurDataURL={heroImage.blurDataURL}
              className="object-cover"
            />
          </div>
          <div className="container-luxe flex flex-col justify-center py-16 md:py-24 lg:py-20 lg:pr-16 xl:pr-24">
            <FadeIn>
              <p className="eyebrow flex items-center gap-4 text-gold">
                <span aria-hidden className="h-px w-8 bg-current opacity-70" />
                Bespoke · Made to order
              </p>
            </FadeIn>
            <FadeIn delay={0.08}>
              <h1 className="mt-7 text-[2.75rem] leading-[1.05] md:text-6xl lg:text-[4.25rem]">
                Create your <em className="text-maroon">own piece</em>
              </h1>
            </FadeIn>
            <FadeIn delay={0.16}>
              <p className="mt-7 max-w-[44ch] text-[0.95rem] leading-relaxed text-muted md:text-base">
                A necklace drawn around your grandmother&rsquo;s kundan, a solitaire for a question you are about to ask, a bangle
                that carries a name inside it. Tell us the idea; our designers and karigars will do the rest.
              </p>
            </FadeIn>
            <FadeIn delay={0.24} className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-8 text-sm">
              <p>
                <span className="block font-serif text-2xl">4–8</span>
                <span className="text-muted">weeks, sketch to polish</span>
              </p>
              <p>
                <span className="block font-serif text-2xl">₹50,000</span>
                <span className="text-muted">commissions begin from</span>
              </p>
              <p>
                <span className="block font-serif text-2xl">Free</span>
                <span className="text-muted">first consultation</span>
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* The four steps */}
      <section aria-labelledby="process-title" className="bg-ink py-24 text-cream md:py-32">
        <div className="container-luxe">
          <FadeIn className="max-w-2xl">
            <p className="eyebrow flex items-center gap-4 text-gold-soft">
              <span aria-hidden className="h-px w-8 bg-current opacity-70" />
              The process
            </p>
            <h2 id="process-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl lg:text-[3.5rem]">
              Four unhurried <em className="text-gold-soft">steps</em>
            </h2>
          </FadeIn>
          <ol className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <FadeIn as="li" key={step.title} delay={i * 0.08} className="border-t border-gold-soft/30 pt-7">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-serif text-[2.75rem] italic leading-none text-gold-soft">{String(i + 1).padStart(2, "0")}</span>
                  <span className="eyebrow text-[0.56rem] text-cream/50">{step.time}</span>
                </div>
                <h3 className="mt-6 font-serif text-2xl">{step.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-cream/70">{step.body}</p>
              </FadeIn>
            ))}
          </ol>
        </div>
      </section>

      {/* The form */}
      <section aria-labelledby="brief-title" className="container-luxe py-24 md:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-4">
            <FadeIn>
              <p className="eyebrow flex items-center gap-4 text-gold">
                <span aria-hidden className="h-px w-8 bg-current opacity-70" />
                Begin a commission
              </p>
              <h2 id="brief-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
                Tell us your <em className="text-maroon">idea</em>
              </h2>
              <p className="mt-6 max-w-[40ch] text-[0.95rem] leading-relaxed text-muted">
                A few details help us prepare for the first conversation. Have an image you love? Paste a link to it (Pinterest,
                Instagram or a photo album) and we will look before we call.
              </p>
            </FadeIn>
            <FadeIn delay={0.1} className="relative mt-12 hidden aspect-[4/5] overflow-hidden bg-ivory lg:block">
              <Image
                src={detailImage.src}
                alt={detailImage.alt}
                fill
                sizes="(min-width: 1280px) 26vw, 30vw"
                placeholder="blur"
                blurDataURL={detailImage.blurDataURL}
                className="object-cover"
              />
            </FadeIn>
            <FadeIn delay={0.15} className="mt-10 text-sm leading-relaxed text-muted">
              Prefer to talk?{" "}
              <a href={CONTACT.phoneHref} className="link-underline max-md:-my-3 max-md:py-3 text-charcoal [--underline-color:var(--color-gold)]">
                {CONTACT.phone}
              </a>
            </FadeIn>
          </div>
          <FadeIn delay={0.05} className="lg:col-span-7 lg:col-start-6">
            <CustomDesignForm />
          </FadeIn>
        </div>
      </section>
    </>
  );
}
