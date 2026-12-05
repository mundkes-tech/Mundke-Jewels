import Link from "next/link";
import { Suspense } from "react";
import Button from "@/components/ui/Button";
import FadeIn from "@/components/ui/FadeIn";
import ParallaxImage from "@/components/ui/ParallaxImage";
import ProductCard from "@/components/product/ProductCard";
import AnimatedGrid from "@/components/shop/AnimatedGrid";
import { ProductCardSkeleton } from "@/components/shop/ShopSkeleton";
import CatalogueUnavailable from "@/components/ui/CatalogueUnavailable";
import JsonLd from "@/components/ui/JsonLd";
import { shopHref } from "@/lib/catalog";
import { editorial } from "@/lib/images";
import { catalogueOrNull, queryProducts } from "@/lib/products";
import { breadcrumbJsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "The Bridal Edit",
  description:
    "Kundan chokers, temple necklaces, polki jhumkas and heirloom bangles for the Indian bride, with private trousseau viewings at our Pune boutique.",
  path: "/bridal",
});

const SERVICES = [
  { title: "Private viewings", body: "The bridal salon reserved for you and your family, with the collection laid out on velvet." },
  { title: "Trousseau planning", body: "One designer to plan every piece, from the mehendi to the reception, within one budget." },
  { title: "Heirloom remodelling", body: "A grandmother’s necklace reset for today, keeping every original stone." },
  { title: "After the wedding", body: "Free cleaning and polishing before every anniversary, and lifetime exchange." },
];

/*
 * A centred, wrapping row instead of the shop grid: the edit is small (five
 * pieces today), so the cards sit in one row on wide screens and any last
 * row is centred rather than left hanging.
 */
const EDIT_LIST = "flex flex-wrap justify-center gap-x-3 gap-y-12 sm:gap-x-5 md:gap-x-6 md:gap-y-16 xl:gap-x-8";
const EDIT_ITEM =
  "w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-8rem)/5)]";

export default function BridalPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "The Bridal Edit", path: "/bridal" },
        ])}
      />
      {/* Full-width opening image; copy sits over it from md, beneath it on phones. */}
      <section className="relative isolate bg-ink pt-[var(--header-h)] text-cream">
        <div className="relative md:flex md:min-h-[calc(100svh-var(--header-h))] md:items-end">
          <div className="relative h-[58svh] min-h-[22rem] md:absolute md:inset-0 md:-z-10 md:h-auto">
            <ParallaxImage
              image={editorial.bridal}
              preload
              strength={6}
              imageClassName="object-cover object-[55%_20%] md:object-[center_24%]"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent md:hidden" />
            <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-ink/85 via-ink/35 to-transparent md:block" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-1/2 bg-gradient-to-t from-ink/70 to-transparent md:block" />
          </div>

          <div className="container-luxe relative -mt-14 pb-16 md:mt-0 md:pb-24 lg:pb-28">
            <div className="max-w-xl">
              <FadeIn>
                <p className="eyebrow flex items-center gap-4 text-gold-soft">
                  <span aria-hidden className="h-px w-10 bg-current" />
                  Collection · 2026
                </p>
              </FadeIn>
              <FadeIn delay={0.1}>
                <h1 id="bridal-hero-title" className="mt-7 text-[3.25rem] leading-[1] md:text-7xl lg:text-[6.25rem]">
                  The <em className="text-gold-soft">Bridal</em>
                  <br />
                  Edit
                </h1>
              </FadeIn>
              <FadeIn delay={0.2}>
                <p className="mt-7 max-w-md text-[0.95rem] leading-relaxed text-cream/75 md:text-base">
                  Made for the day you will remember forever, and for the daughter who will wear it next.
                </p>
              </FadeIn>
              <FadeIn delay={0.3} className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5">
                <Button href="#bridal-edit" tone="light" variant="outline">
                  View the pieces
                </Button>
                <Button href="/contact" variant="text" tone="light">
                  <span className="link-underline [--underline-color:var(--color-gold-soft)]">Book a private viewing</span>
                </Button>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="container-luxe py-24 md:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-12">
          <FadeIn className="lg:col-span-5">
            <p className="eyebrow flex items-center gap-4 text-gold-ink">
              <span aria-hidden className="h-px w-8 bg-current opacity-70" />
              Since our first bride, 1987
            </p>
            <h2 className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
              Jewellery that joins <em className="text-maroon">two families</em>
            </h2>
          </FadeIn>
          <FadeIn delay={0.1} className="space-y-5 text-[0.95rem] leading-relaxed text-muted md:text-base lg:col-span-6 lg:col-start-7 lg:pt-12">
            <p>
              For almost forty years, Pune&rsquo;s brides have climbed the stairs at Laxmi Road with their mothers, aunts and
              grandmothers to choose the pieces they would wear on the most photographed day of their lives.
            </p>
            <p>
              Our bridal work is made in-house by karigars trained in kundan, temple and polki, in 22 karat gold that is BIS
              hallmarked to the last earring back. Every set can be adjusted, lengthened or matched to the colour of your lehenga
              or Paithani.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* The Bridal Edit: occasion = Bridal, from MongoDB */}
      <section id="bridal-edit" aria-labelledby="bridal-edit-title" className="scroll-mt-[var(--nav-h)] border-t border-line pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="container-luxe">
          <FadeIn className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-4 text-gold-ink">
                <span aria-hidden className="h-px w-8 bg-current opacity-70" />
                The pieces
              </p>
              <h2 id="bridal-edit-title" className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl lg:text-[3.5rem]">
                The <em className="text-maroon">Bridal</em> Edit
              </h2>
            </div>
            <Button href={shopHref({ occasion: "bridal", sort: "featured" })} variant="text">
              <span className="link-underline [--underline-color:var(--color-gold)]">Filter in the collection</span>
            </Button>
          </FadeIn>
          <Suspense fallback={<BridalGridSkeleton />}>
            <BridalGrid />
          </Suspense>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="bridal-services-title" className="border-y border-line bg-ivory/50 py-24 md:py-28">
        <div className="container-luxe">
          <FadeIn>
            <h2 id="bridal-services-title" className="text-center text-[2rem] leading-tight md:text-[2.75rem]">
              The bridal <em className="text-maroon">service</em>
            </h2>
          </FadeIn>
          <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => (
              <FadeIn as="li" key={s.title} delay={i * 0.07} className="border-t border-gold/40 pt-6">
                <h3 className="font-serif text-xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
              </FadeIn>
            ))}
          </ul>
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-ink py-24 text-center text-cream md:py-32">
        <FadeIn className="container-luxe flex flex-col items-center">
          <span aria-hidden className="h-px w-12 bg-gold-soft" />
          <h2 className="mt-9 max-w-[18ch] text-[2.25rem] leading-[1.1] md:text-5xl lg:text-[3.5rem]">
            Book a <em className="text-gold-soft">private viewing</em>
          </h2>
          <p className="mt-6 max-w-[46ch] text-[0.95rem] leading-relaxed text-cream/70">
            Two quiet hours in our bridal salon, for you and the people whose opinion matters most. Complimentary, by appointment.
          </p>
          <div className="mt-11 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <Button href="/contact" tone="light">
              Book a private viewing
            </Button>
            <Button href="/custom-design" variant="outline" tone="light">
              Design a bridal set
            </Button>
          </div>
        </FadeIn>
      </section>
    </>
  );
}

async function BridalGrid() {
  const products = await catalogueOrNull(queryProducts({ occasion: "bridal", sort: "featured" }), "bridal edit");
  if (!products) return <CatalogueUnavailable />;

  if (products.length === 0) {
    return (
      <p className="py-12 text-center text-muted">
        The bridal pieces are being photographed. Please <Link className="link-underline text-charcoal" href="/contact">ask our concierge</Link> for a
        private viewing.
      </p>
    );
  }

  return (
    <AnimatedGrid
      className={EDIT_LIST}
      itemClassName={EDIT_ITEM}
      items={products.map((product) => ({
        id: product.id,
        node: <ProductCard product={product} sizes="(min-width: 1280px) 18vw, (min-width: 768px) 30vw, 46vw" />,
      }))}
    />
  );
}

function BridalGridSkeleton() {
  return (
    <ul aria-busy aria-label="Loading the Bridal Edit" className={EDIT_LIST}>
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className={EDIT_ITEM}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
