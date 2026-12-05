import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/account/AuthShell";
import { LoginForm } from "@/components/account/AuthForms";
import { safeCallbackUrl } from "@/lib/account";
import { CHECKOUT_PATH, CHECKOUT_SIGN_IN_NOTE } from "@/lib/checkout-link";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Sign In",
  description:
    "Sign in to your Mundke Jewels account to follow your orders and deliveries, keep your details up to date and see every piece you have bought from us.",
  path: "/login",
  noindex: true,
});

/**
 * Sign in. Already signed in? proxy.ts sends you on to your account. The
 * callbackUrl (same-site paths only) is URL data, so it is read inside
 * Suspense; the fallback is the same form heading to /account.
 */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<Login callbackUrl="/account" />}>
      <LoginWithCallback searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginWithCallback({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { callbackUrl } = await searchParams;
  return <Login callbackUrl={safeCallbackUrl(Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl)} />;
}

function Login({ callbackUrl }: { callbackUrl: string }) {
  const tabQuery = callbackUrl !== "/account" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
  return (
    <AuthShell
      mode="login"
      tabQuery={tabQuery}
      note={callbackUrl === CHECKOUT_PATH ? CHECKOUT_SIGN_IN_NOTE : undefined}
      title={
        <>
          Welcome <em className="text-maroon">back</em>
        </>
      }
      intro="Sign in to follow your orders and keep your details up to date."
    >
      <LoginForm callbackUrl={callbackUrl} />
    </AuthShell>
  );
}
