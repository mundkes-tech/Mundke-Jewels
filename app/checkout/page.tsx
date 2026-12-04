import type { Metadata } from "next";
import { currentUser } from "@/auth";
import CheckoutView from "@/components/checkout/CheckoutView";
import PageIntro from "@/components/store/PageIntro";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Review your order and pay securely with Stripe. Insured delivery across India.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  // The signed-in client (name and email only), as a promise: the page shell stays static.
  const client = currentUser().then((u) => (u ? { name: u.name, email: u.email } : null));
  return (
    <section className="container-luxe pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pb-32 md:pt-[calc(var(--header-h)+4rem)]">
      <PageIntro
        eyebrow="Secure Checkout"
        title={
          <>
            Review your <em className="text-maroon">order</em>
          </>
        }
      />
      <CheckoutView client={client} />
    </section>
  );
}
