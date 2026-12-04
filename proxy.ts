import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/account";
import { findOwnOrder } from "@/lib/account-orders";
import { isKnownProductSlug } from "@/lib/product-lookup";

/*
 * Runs before rendering, on the Node.js runtime, because with Cache Components
 * a page streams its shell (status locked at 200) before it could call
 * notFound() or redirect(). Doing the checks here gives real status codes:
 *
 *  - /product/:slug   unknown slug → genuine 404 (lib/product-lookup.ts keeps
 *                     an in-memory slug index, so most requests never touch
 *                     the database).
 *  - /account/...     signed out → 307 to /login?callbackUrl=…
 *  - /account/orders/:orderNumber  not this user's order → genuine 404.
 *  - /login, /register  already signed in → straight on to the account (or the
 *                     same-site callbackUrl).
 *
 * The account pages repeat these checks on the server (defence in depth):
 * the proxy is about status codes, not the only lock on the door.
 */
export const config = {
  matcher: ["/product/:slug", "/account", "/account/:path*", "/login", "/register"],
};

/** Rewrite to a path no route matches: Next renders app/not-found.tsx with a real 404. */
const notFound = (request: NextRequest) => NextResponse.rewrite(new URL("/_not-found-page", request.url));

export const proxy = auth(async (request) => {
  const { pathname } = request.nextUrl;

  if (pathname === "/login" || pathname === "/register") {
    if (!request.auth?.user?.id) return NextResponse.next();
    return NextResponse.redirect(new URL(safeCallbackUrl(request.nextUrl.searchParams.get("callbackUrl")), request.url));
  }

  if (pathname.startsWith("/account")) {
    const userId = request.auth?.user?.id;
    if (!userId) {
      const login = new URL("/login", request.url);
      login.searchParams.set("callbackUrl", pathname + request.nextUrl.search);
      return NextResponse.redirect(login);
    }

    const orderNumber = pathname.match(/^\/account\/orders\/([^/]+)\/?$/)?.[1];
    if (orderNumber) {
      try {
        if (!(await findOwnOrder(userId, decodeURIComponent(orderNumber)))) return notFound(request);
      } catch (error) {
        // Database unreachable: let the page render; it checks ownership again.
        console.error("[proxy] order lookup failed:", error instanceof Error ? error.message : error);
      }
    }
    return NextResponse.next();
  }

  const slug = decodeURIComponent(pathname.split("/")[2] ?? "").toLowerCase();
  let known: boolean;
  try {
    known = await isKnownProductSlug(slug);
  } catch (error) {
    // Database unreachable: don't 404 real products. The page renders its own
    // not-found UI (status 200) or the error page.
    console.error("[proxy] product lookup failed:", error instanceof Error ? error.message : error);
    return NextResponse.next();
  }
  // (Rewriting to the product URL itself would reuse its prerendered shell, whose status is already 200.)
  return known ? NextResponse.next() : notFound(request);
});
