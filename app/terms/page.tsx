import Link from "next/link";
import PolicyPage from "@/components/content/PolicyPage";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms that apply when you browse and buy from Mundke Jewels: pricing and GST, orders and payments, insured delivery, returns and our guarantees.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title={
        <>
          Terms of <em className="text-maroon">service</em>
        </>
      }
      intro="The plain-spoken terms that apply when you shop with Mundke Jewels, online or at our boutique."
      updated="1 December 2026"
      sections={[
        {
          id: "pricing",
          title: "Prices",
          body: (
            <p>
              Prices are shown in Indian rupees and include all taxes. Gold prices follow the market, so a piece&rsquo;s price may
              change from day to day; the price you pay is the one shown when you complete checkout.
            </p>
          ),
        },
        {
          id: "orders",
          title: "Orders",
          body: (
            <p>
              Your order is confirmed once payment succeeds. In the rare event that a piece cannot be supplied, we will tell you
              immediately and refund you in full. We may limit quantities of any piece.
            </p>
          ),
        },
        {
          id: "purity",
          title: "Purity and certification",
          body: (
            <p>
              All gold carries a BIS HUID hallmark and natural diamonds of 0.30 ct and above carry an IGI or GIA certificate. Weights
              are stated within a tolerance of ±2%. If an independent assay ever disagrees with our hallmark, we will refund the
              piece in full.
            </p>
          ),
        },
        {
          id: "returns",
          title: "Returns and exchange",
          body: (
            <p>
              Our <Link href="/shipping-returns#returns">15-day returns</Link> and{" "}
              <Link href="/shipping-returns#lifetime-exchange">lifetime exchange</Link> policies form part of these terms.
            </p>
          ),
        },
        {
          id: "law",
          title: "Governing law",
          body: <p>These terms are governed by the laws of India, and the courts of Pune have jurisdiction.</p>,
        },
      ]}
    />
  );
}
