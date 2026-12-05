/*
 * Where a "Checkout" button goes. Checkout needs an account (the bag doesn't):
 * signed-out visitors are sent to sign in first and come straight back to
 * /checkout, with their bag (localStorage) untouched.
 */

export const CHECKOUT_PATH = "/checkout";
export const CHECKOUT_SIGN_IN_HREF = `/login?callbackUrl=${CHECKOUT_PATH}`;

/** Shown above the sign-in and create-account forms when they lead back to checkout. */
export const CHECKOUT_SIGN_IN_NOTE = "Create an account or sign in to complete your purchase. Your bag is saved.";

/** `signedIn` is null until known: treat it as signed in (the proxy redirects anyway). */
export function checkoutLink(signedIn: boolean | null, label: string): { href: string; label: string } {
  return signedIn === false ? { href: CHECKOUT_SIGN_IN_HREF, label: "Sign in to checkout" } : { href: CHECKOUT_PATH, label };
}
