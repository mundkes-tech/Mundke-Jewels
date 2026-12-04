import type { Metadata } from "next";
import CartView from "@/components/store/CartView";
import PageIntro from "@/components/store/PageIntro";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review the pieces in your Mundke Jewels bag. Free insured delivery across India on orders over ₹10,000.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <section className="container-luxe pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pb-32 md:pt-[calc(var(--header-h)+4rem)]">
      <PageIntro
        eyebrow="Shopping Bag"
        title={
          <>
            Your <em className="text-maroon">bag</em>
          </>
        }
      />
      <CartView />
    </section>
  );
}
