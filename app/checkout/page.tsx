import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/auth";
import CheckoutView, { CheckoutSkeleton } from "@/components/checkout/CheckoutView";
import PageIntro from "@/components/store/PageIntro";
import { CHECKOUT_SIGN_IN_HREF } from "@/lib/checkout-link";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Secure Checkout",
  description:
    "Review your Mundke Jewels order and pay securely with Stripe. Every piece is BIS hallmarked, certified and delivered fully insured across India.",
  path: "/checkout",
  noindex: true,
});

/**
 * Checkout needs an account. proxy.ts sends signed-out visitors to
 * /login?callbackUrl=/checkout before anything renders (a real 307); the check
 * is repeated here (defence in depth), inside Suspense so the shell stays static.
 */
export default function CheckoutPage() {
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
      <Suspense fallback={<CheckoutSkeleton />}>
        <AccountCheckout />
      </Suspense>
    </section>
  );
}

async function AccountCheckout() {
  const user = await currentUser();
  if (!user) redirect(CHECKOUT_SIGN_IN_HREF);
  return <CheckoutView client={{ name: user.name, email: user.email }} />;
}
