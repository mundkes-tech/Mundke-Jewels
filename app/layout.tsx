import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Footer from "@/components/layout/Footer";
import MotionProvider from "@/components/layout/MotionProvider";
import NavbarShell from "@/components/layout/NavbarShell";
import { currentUser } from "@/auth";
import { firstName } from "@/lib/account";
import QuickViewProvider from "@/components/product/QuickViewProvider";
import MiniCart from "@/components/store/MiniCart";
import StoreProvider from "@/components/store/StoreProvider";
import { getGoldQuote } from "@/lib/gold";
import { catalogueOrNull, getCatalogSnapshot, getCategories } from "@/lib/products";
import { ALLOW_INDEXING, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/*
 * Site-wide metadata. Pages add their own title and description through
 * pageMetadata() (lib/site.ts). The share image comes from
 * app/opengraph-image.tsx, the icons from app/icon.tsx and app/apple-icon.tsx.
 * No canonical here: it would be inherited by every page.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["fine jewellery", "Pune jeweller", "bridal jewellery", "22K gold", "kundan", "temple jewellery", "diamond rings", "BIS hallmark"],
  openGraph: {
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  // Demo store: stay out of search engines unless ALLOW_INDEXING=true.
  robots: ALLOW_INDEXING
    ? { index: true, follow: true }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#14100f",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const categories = await getCategories();
  // A promise, not awaited: the shell stays static and the catalogue streams to
  // the store, which resolves cart lines once it arrives. If the database is
  // unreachable it resolves to an empty catalogue (logged on the server, so the
  // browser console stays clean). catalogueOrNull rethrows Next's own
  // prerender/dynamic signals (unstable_rethrow), so the shell still prerenders.
  const catalog = catalogueOrNull(getCatalogSnapshot(), "catalogue snapshot").then((items) => items ?? []);
  // Same idea for the gold rate: a promise that never rejects (null = hide it).
  const gold = getGoldQuote();
  // The signed-in client's first name for the navbar (only that leaves the server), as an unawaited promise.
  const account = currentUser().then((u) => (u ? { firstName: firstName(u.name) || "Account" } : null));
  const signedIn = account.then((a) => a !== null);

  return (
    <html lang="en-IN" className={`${playfair.variable} ${inter.variable}`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="eyebrow sr-only z-[60] bg-maroon px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <MotionProvider>
          <StoreProvider catalog={catalog} signedIn={signedIn}>
            <NavbarShell announcement={<AnnouncementBar gold={gold} />} categories={categories} account={account} />
            <QuickViewProvider>
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
            </QuickViewProvider>
            <Footer />
            <MiniCart />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
