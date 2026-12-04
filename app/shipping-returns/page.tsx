import Link from "next/link";
import PolicyPage from "@/components/content/PolicyPage";
import { CONTACT, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Shipping & Returns",
  description:
    "Complimentary insured delivery across India above ₹10,000, 15-day returns on unworn pieces, and lifetime exchange on Mundke gold.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <PolicyPage
      eyebrow="Client Care"
      title={
        <>
          Shipping <em className="text-maroon">&amp;</em> returns
        </>
      }
      intro="Every piece leaves our atelier hallmarked, certified and fully insured, and remains in our care for as long as you own it."
      updated="1 December 2026"
      sections={[
        {
          id: "delivery",
          title: "Insured delivery",
          body: (
            <>
              <p>
                Delivery is <strong>complimentary on orders above ₹10,000</strong>; below that, a flat ₹499 covers insured, tracked
                shipping. We deliver across India through specialist valuables couriers, in tamper-evident packaging, and every
                consignment is insured for its full value until it is in your hands.
              </p>
              <ul>
                <li>Ready pieces are dispatched within 3 working days, with tracking sent by SMS and email.</li>
                <li>Metro cities usually receive their order in 2 to 4 working days; other pin codes in 4 to 7.</li>
                <li>A signature and photo identification are required on delivery. We never leave jewellery unattended.</li>
                <li>Resized, engraved and made-to-order pieces ship once they are finished; we will confirm the date with you.</li>
              </ul>
            </>
          ),
        },
        {
          id: "packaging",
          title: "What arrives",
          body: (
            <p>
              Each piece comes in our signature maroon box with its BIS HUID hallmark, a diamond or gemstone certificate where
              relevant, a care card and a polishing cloth. Your invoice travels separately by email, so the box can be a gift.
            </p>
          ),
        },
        {
          id: "returns",
          title: "15-day returns",
          body: (
            <>
              <p>
                If a piece is not quite right, you may return it within <strong>15 days of delivery</strong>, unworn and in its
                original packaging with all certificates. Write to us at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> and we
                will arrange an insured collection at no cost.
              </p>
              <ul>
                <li>Refunds are made to the original payment method within 7 working days of the piece reaching us.</li>
                <li>Engraved, resized and commissioned pieces are made for you alone and cannot be returned.</li>
                <li>Earrings are returnable only with their hygiene seal intact.</li>
              </ul>
            </>
          ),
        },
        {
          id: "lifetime-exchange",
          title: "Lifetime exchange",
          body: (
            <p>
              Mundke gold can be exchanged or upgraded <strong>for as long as you own it</strong>, at the day&rsquo;s prevailing gold
              rate, at our Laxmi Road boutique. Diamonds are exchanged at 90% of their current value. Bring the piece with its invoice
              or certificate; our karigars will test and weigh it in front of you.
            </p>
          ),
        },
        {
          id: "aftercare",
          title: "Aftercare",
          body: (
            <p>
              Cleaning, polishing and a prong check are complimentary once a year. Repairs are quoted before any work begins. For
              sizing help, see our <Link href="/faq#sizing">ring and bangle size guide</Link>.
            </p>
          ),
        },
      ]}
    />
  );
}
