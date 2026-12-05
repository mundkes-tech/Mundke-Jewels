import type { Metadata } from "next";
import CartView from "@/components/store/CartView";
import PageIntro from "@/components/store/PageIntro";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Shopping Bag",
  description:
    "Review the pieces in your Mundke Jewels bag, adjust sizes and quantities, and enjoy complimentary insured delivery across India on orders over ₹10,000.",
  path: "/cart",
  noindex: true,
});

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
