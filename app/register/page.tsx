import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/account/AuthShell";
import { RegisterForm } from "@/components/account/AuthForms";
import { safeCallbackUrl } from "@/lib/account";
import { CHECKOUT_PATH, CHECKOUT_SIGN_IN_NOTE } from "@/lib/checkout-link";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Create an Account",
  description:
    "Create a Mundke Jewels account to keep every order, delivery and certificate in one place. Orders placed earlier with your email appear automatically.",
  path: "/register",
  noindex: true,
});

/** Create an account (same shell as /login; the callbackUrl is read inside Suspense). */
export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <Suspense fallback={<Register callbackUrl="/account" />}>
      <RegisterWithCallback searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterWithCallback({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const { callbackUrl } = await searchParams;
  return <Register callbackUrl={safeCallbackUrl(Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl)} />;
}

function Register({ callbackUrl }: { callbackUrl: string }) {
  const tabQuery = callbackUrl !== "/account" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
  return (
    <AuthShell
      mode="register"
      tabQuery={tabQuery}
      note={callbackUrl === CHECKOUT_PATH ? CHECKOUT_SIGN_IN_NOTE : undefined}
      title={
        <>
          Join the <em className="text-maroon">salon</em>
        </>
      }
      intro="One place for every order, delivery and certificate, kept by the house since 1987."
    >
      <RegisterForm callbackUrl={callbackUrl} />
    </AuthShell>
  );
}
