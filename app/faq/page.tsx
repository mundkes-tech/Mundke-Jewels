import Link from "next/link";
import type { ReactNode } from "react";
import AccordionItem from "@/components/ui/Accordion";
import Button from "@/components/ui/Button";
import FadeIn from "@/components/ui/FadeIn";
import PageHeader from "@/components/content/PageHeader";
import SampleNote from "@/components/content/SampleNote";
import JsonLd from "@/components/ui/JsonLd";
import { faqJsonLd } from "@/lib/seo";
import { CONTACT, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "FAQ & Size Guide",
  description:
    "Answers on payment, insured delivery, returns, BIS hallmarking and diamond certificates, jewellery care, plus our Indian ring and bangle size guide.",
  path: "/faq",
});

const RING_SIZES: [string, string, string][] = [
  ["8", "15.6", "48.7"],
  ["10", "16.0", "50.3"],
  ["12", "16.5", "51.8"],
  ["14", "17.1", "53.8"],
  ["16", "17.7", "55.7"],
  ["18", "18.3", "57.6"],
  ["20", "18.9", "59.5"],
];

const BANGLE_SIZES: [string, string, string][] = [
  ["2.4", "2¼ in", "57.2"],
  ["2.6", "2⅜ in", "60.3"],
  ["2.8", "2½ in", "63.5"],
  ["2.10", "2⅝ in", "66.7"],
];

const groups: { id: string; title: string; items: { q: string; a: ReactNode; open?: boolean }[] }[] = [
  {
    id: "orders",
    title: "Orders & payment",
    items: [
      {
        q: "How can I pay?",
        a: (
          <p>
            Online, by card through Stripe&rsquo;s secure checkout. At the boutique we also accept UPI, bank transfer and old gold
            exchange. (This demo store runs Stripe in test mode, so no real payment is taken.)
          </p>
        ),
      },
      {
        q: "Do prices include taxes?",
        a: <p>Yes. Every price on the site includes GST. Gold prices follow the market and may change from day to day.</p>,
      },
      {
        q: "Can I reserve a piece or see it before buying?",
        a: (
          <p>
            Of course. <Link href="/contact">Book a private viewing</Link> and we will hold the piece for you at Laxmi Road for up
            to 48 hours.
          </p>
        ),
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery & returns",
    items: [
      {
        q: "How long does delivery take?",
        a: (
          <p>
            Ready pieces leave our atelier within 3 working days and arrive in 2 to 7 working days, fully insured and tracked. See{" "}
            <Link href="/shipping-returns">Shipping &amp; Returns</Link>.
          </p>
        ),
      },
      { q: "Do you ship outside India?", a: <p>Not yet. We currently deliver to every serviceable pin code in India.</p> },
      {
        q: "What if a piece isn't right?",
        a: (
          <p>
            Unworn pieces may be returned within 15 days in their original packaging. Engraved, resized and commissioned pieces are
            final sale.
          </p>
        ),
      },
    ],
  },
  {
    id: "sizing",
    title: "Size guide",
    items: [
      {
        q: "Ring sizes (Indian)",
        open: true,
        a: (
          <>
            <p>
              Measure the inside diameter of a ring that fits the intended finger, or wrap a strip of paper around the finger and
              measure its length for the circumference. Fingers swell in the evening and in warm weather, so measure then.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Indian size</th>
                  <th scope="col">Diameter (mm)</th>
                  <th scope="col">Circumference (mm)</th>
                </tr>
              </thead>
              <tbody>
                {RING_SIZES.map(([size, dia, circ]) => (
                  <tr key={size}>
                    <td>{size}</td>
                    <td>{dia}</td>
                    <td>{circ}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ),
      },
      {
        q: "Bangle sizes",
        a: (
          <>
            <p>
              Bangle sizes describe the inner diameter. Bring your thumb and little finger together as if slipping on a bangle and
              measure across the widest part of the hand.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Inches</th>
                  <th scope="col">Inner diameter (mm)</th>
                </tr>
              </thead>
              <tbody>
                {BANGLE_SIZES.map(([size, inches, mm]) => (
                  <tr key={size}>
                    <td>{size}</td>
                    <td>{inches}</td>
                    <td>{mm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ),
      },
      {
        q: "Can a ring be resized?",
        a: <p>Most gold rings can be resized by up to two sizes, free of charge within the first year. Eternity bands cannot.</p>,
      },
    ],
  },
  {
    id: "certification",
    title: "Hallmarking & certification",
    items: [
      {
        q: "What is a BIS HUID hallmark?",
        a: (
          <p>
            Every piece of Mundke gold is hallmarked by a Bureau of Indian Standards centre with a unique six-digit HUID code. You
            can verify it yourself in the government&rsquo;s BIS CARE app.
          </p>
        ),
      },
      {
        q: "Are your diamonds certified?",
        a: (
          <p>
            Yes. Our diamonds are natural and conflict-free, and stones of 0.30 ct and above come with an IGI or GIA grading report
            in the box.
          </p>
        ),
      },
    ],
  },
  {
    id: "care",
    title: "Caring for your jewellery",
    items: [
      {
        q: "How should I clean my pieces?",
        a: (
          <p>
            Gold: a soft dry cloth, or lukewarm water with a drop of mild soap. Diamonds: soak and brush gently with a soft brush.
            Silver: the anti-tarnish cloth in your box. Avoid perfume, chlorine and household cleaners.
          </p>
        ),
      },
      {
        q: "Do you offer servicing?",
        a: <p>Cleaning, polishing and a prong check are complimentary once a year at our boutique.</p>,
      },
    ],
  },
  {
    id: "bespoke",
    title: "Bespoke & remodelling",
    items: [
      {
        q: "Can you make a piece just for me?",
        a: (
          <p>
            Yes. Most commissions take 4 to 8 weeks from first sketch to final polish. <Link href="/custom-design">Begin a commission</Link>.
          </p>
        ),
      },
      {
        q: "Can you remodel a family heirloom?",
        a: <p>Often beautifully. Bring the piece to the atelier and our designers will suggest ways to give it a second life.</p>,
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(groups.flatMap((g) => g.items))} />
      <PageHeader
        eyebrow="Client Care"
        title={
          <>
            Questions, <em className="text-maroon">answered</em>
          </>
        }
        intro="Everything you might wish to know before, during and long after choosing a piece. If your question is not here, we are a message away."
      />
      <div className="container-luxe border-t border-line pb-24 pt-12 md:pb-32 md:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <nav aria-label="Topics" className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-[calc(var(--nav-h)+2.5rem)]">
              <p className="eyebrow text-[0.58rem] text-gold-ink">Topics</p>
              <ol className="mt-6 flex flex-col gap-3.5 border-l border-line pl-5">
                {groups.map((g) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="link-underline text-sm text-muted transition-colors duration-500 hover:text-charcoal">
                      {g.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="flex flex-col gap-16 lg:col-span-8 lg:col-start-5">
            {groups.map((g) => (
              <FadeIn as="section" key={g.id} y={16}>
                <h2 id={g.id} className="scroll-mt-[calc(var(--nav-h)+2rem)] border-b border-line pb-5 text-[1.75rem] leading-tight md:text-[2.1rem]">
                  {g.title}
                </h2>
                {g.items.map((item) => (
                  <AccordionItem key={item.q} group={`faq-${g.id}`} title={item.q} defaultOpen={item.open} titleClassName="font-serif text-lg md:text-xl">
                    <div className="prose-luxe">{item.a}</div>
                  </AccordionItem>
                ))}
              </FadeIn>
            ))}

            <FadeIn className="flex flex-col items-start gap-6 bg-ivory/70 px-7 py-10 md:flex-row md:items-center md:justify-between md:px-10">
              <div>
                <p className="font-serif text-2xl">Still wondering?</p>
                <p className="mt-2 text-sm text-muted">
                  Call {CONTACT.phone} or write to us; we reply within one working day.
                </p>
              </div>
              <Button href="/contact">Contact the atelier</Button>
            </FadeIn>
            <SampleNote />
          </div>
        </div>
      </div>
    </>
  );
}
