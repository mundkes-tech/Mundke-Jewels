@AGENTS.md

# Mundke Jewels

Portfolio-quality e-commerce site for **Mundke Jewels**, a fictional Indian fine-jewellery house (Pune, est. 1987). It is shown to clients and in Instagram reels, so **visual polish and first impression come before features**. Every screen must look just as good on mobile.

## Stack

- **Next.js 16.5** (App Router, TypeScript, Turbopack) with `cacheComponents` + `partialPrefetching` enabled. This version differs from older Next.js: check `node_modules/next/dist/docs/` before using an API.
  - URL data (`params`, `searchParams`) must be read **inside a `<Suspense>` boundary**, with a skeleton fallback that matches the final layout (see `app/shop/page.tsx`, `app/product/[slug]/page.tsx`). Otherwise dev reports "URL data outside of Suspense". Static parts of a page (e.g. the shop header) stay outside so they prerender.
  - Status codes: once the shell streams, the status is locked at 200, so `notFound()` inside a page can't produce a 404. Real 404s for unknown products and for someone else's order, and the 307 from `/account` to `/login`, come from `proxy.ts`, which checks first and redirects or rewrites to an unmatched path. Apply the same pattern to any future dynamic route that needs a correct 404. `dynamicParams` is not available with Cache Components.
  - `next/image`: use `preload` / `loading="eager"`, not the deprecated `priority`.
  - Pages stay mounted (React `<Activity>`) after navigation: reset transient UI (dropdowns, drawers, lightboxes) with a `useLayoutEffect` cleanup that only sets state, and use `useId()` instead of hard-coded DOM ids.
- **zod 4** for server-side form validation.
- **Resend** for email (plain HTML string templates with inline styles, no react-email).
- **Tailwind CSS v4** (CSS-first `@theme` in `app/globals.css`, no tailwind.config).
- **framer-motion** for animation, **lucide-react** for UI icons (stroke width about 1). Brand/social/payment marks are hand-drawn SVGs in `components/icons.tsx`.
- **MongoDB Atlas + Mongoose** for the catalogue, orders, users and newsletter subscribers; **Stripe Checkout (test mode)** for payments. See **Data layer, orders and payments** below.
- **Auth.js v5** (`next-auth@5` beta) with a Credentials provider (email + password, **bcryptjs** cost 12) and JWT sessions. See **Accounts** below.

## Architecture

- `lib/types.ts`: `Product` (incl. `metal`: "Gold 22K" | "Gold 18K" | "Silver" | "Platinum" | "Diamond", `occasion`: "Bridal" | "Festive" | "Daily Wear" | "Gifting", optional `sizes` and `metalOptions`), `Category`, `ProductImage`. Prices are whole rupees (`number`).
- `lib/products.ts` (`server-only`): the catalogue, **read from MongoDB**, behind **async accessors**: `getProducts`, `getProductBySlug`, `getProductSlugs`, `queryProducts(filters)` (filter + search + sort for /shop as one `find().sort()`), `getRelatedProducts`, `getNewArrivals`, `getBestsellers`, `getCategories`, `getCategoryName`, `getCatalogSnapshot` (the `CatalogItem` list the client store resolves cart lines and wishlist cards from). They return plain serialisable `Product` objects (`_id` → `id`, `isNewArrival` → `isNew`). UI only ever calls these; **components never import models or mongoose**.
- `lib/categories.ts`: the four categories (names, taglines, editorial images) and the search vocabulary per category. Brand configuration, kept in code (not in MongoDB) so the navbar mega-menu stays in the static shell.
- `lib/catalog.ts`: the shop's filter vocabulary (category, metal, occasion, price presets, sort) as `{ value: slug, label }` options, plus `parseShopFilters()` (validates search params, dropping unknown values) and `shopHref()` (builds shareable `/shop?...` URLs). Use these instead of hand-building query strings.
- `lib/product-info.ts`: certification line, care guide, size label and WhatsApp enquiry link per product.
- `lib/format.ts`: `formatPrice()` gives Indian grouping (`₹4,28,500`). Always use it. A price set in Playfair goes through `components/SerifPrice.tsx` (Playfair has no ₹ glyph; the symbol is set in Inter). `formatPhone()` shows Indian mobiles as `+91 98200 12345`.
- `lib/site.ts`: `SITE_NAME`, `SITE_TAGLINE`, `SITE_DESCRIPTION`, `SITE_URL` (from `NEXT_PUBLIC_SITE_URL`), `ALLOW_INDEXING`, the fictional `CONTACT` details (address, phone, email, WhatsApp, maps link, hours: use these, never hard-code them), and `pageMetadata({ title, description, path, image? })`, which every page uses for its metadata (title, description, canonical, Open Graph, Twitter).
- `lib/navigation.ts`: `primaryNav` (desktop: Bridal → `/bridal`, Heritage → `/shop?metal=gold-22k`), `secondaryNav` (mobile menu: Our Story, Custom Design, Contact), `footerNav`. Every link must go to a real page (there are no placeholders left).
- `lib/images.ts`: `img(id, alt)` builds an Unsplash `ProductImage` with a real blur placeholder from `lib/blur-map.ts`. `editorial` holds the bridal and Instagram imagery. The hero photo is local (`public/images/hero.jpg` 2880w, `hero-mobile.jpg` 1200×2400 portrait crop) and described in `lib/hero-image.ts`.
- `lib/use-reduced-motion.ts`: **always import `useReducedMotion` from here, never from framer-motion.** It is a `useSyncExternalStore` media query whose server snapshot is `false`, so reduced-motion visitors get no hydration mismatch (framer's hook reads the media query on the first client render). `MotionConfig reducedMotion="user"` still stops transforms. In dev, framer logs one "You have Reduced Motion enabled" notice per page when the OS setting is on; it is dev-only (production console is clean).
- `lib/seo.ts`: `productDescription()` (price · material · description, ≤160 chars), `productJsonLd()` (schema.org Product + Offer, availability from stock), `jsonLdString()` (escapes `<`).
- `lib/og.tsx` (`server-only`): `next/og` renderer shared by share images and icons. Fonts are WOFF files in `assets/fonts` (Playfair 400 normal/italic, Inter 500 latin + latin-ext as `InterExt`, which carries ₹), loaded with **top-level await** so the brand images prerender as static. Exports `BrandCard`, `Monogram`, `renderProductCard(slug)`.
- `lib/gold.ts` (`server-only`): `getGoldQuote()` → `GoldQuote | null` (per-gram and per-10 g for 24K/22K/18K, whole ₹, `quotedAt`, `stale`), never throws; `goldContent(product)` (grams of gold, net of 0.2 g per carat of stones, and karat). See **Gold price** below.
- `lib/email.ts` (`server-only`): `sendEmail({ to, email, replyTo?, idempotencyKey?, tag })` → `SendResult`, **never throws**. `lib/emails/layout.ts` (email building blocks: `layout`, `button`, `eyebrow`, `hairline`, `esc`, `emailImage`), `lib/emails/templates.ts` (`orderConfirmationEmail`, `ownerOrderEmail`, `ownerEnquiryEmail`, `welcomeEmail`, each returning `{ subject, html, text }`), `lib/emails/fixtures.ts` (preview data). `lib/order-emails.ts`: `sendOrderEmails(sessionId)`, `orderUrl()`. `lib/welcome-email.ts`: `sendWelcomeEmail(user)` (called by `registerAction`). See **Email** below.
- `lib/enquiry.ts` (plain module): form option lists, zod `contactSchema` / `customDesignSchema`, `EnquiryFormState`, `HONEYPOT_FIELD`. `lib/actions/enquiry.ts`: the server actions. `lib/rate-limit.ts`: in-memory sliding window (soft limit on serverless, see the comment). `lib/notify.ts`: `notifyOwnerOfEnquiry()` emails each new enquiry to `OWNER_EMAIL` (Reply-To = client).
- `lib/image-loader.ts`: custom `next/image` loader. Unsplash resizes on its own CDN (`w`, `q`, `auto=format`). New Unsplash photos need an entry in `blur-map.ts` (a tiny base64 JPEG), otherwise they fall back to a flat ivory placeholder.
- `components/`: shared UI (`Navbar` (wrapped by `NavbarShell`, which reads `usePathname()` inside Suspense), `TestModeNote`, `AnnouncementBar`, `Footer`, `Button`, `SectionHeading`, `ProductCard`, `WishlistButton`, `CategoryTile`, `FadeIn`, `ParallaxImage`, `Breadcrumb`, `Toast`, `AccountMenu`, `CatalogueUnavailable`, `SerifPrice`, ...). `ProductCard` takes a `CatalogItem` (a full `Product` also fits) and an optional `actions` slot.
  - `components/forms/`: `fields.tsx` (underlined `TextField`, `TextArea`, `SelectField`, `Honeypot`, `FormAlert`, `SubmitButton` (disabled + gold shimmer while pending), `FormSuccess`, `useFocusFirstError`), `ContactForm`, `CustomDesignForm`. Forms use `useActionState`, `noValidate` (zod on the server is the single source of messages) and `key={state.attempt}` so a failed submit re-mounts with the echoed values.
  - `components/content/`: `PageHeader` (eyebrow + h1 + intro for text-led pages), `PolicyPage` (sticky "On this page" list + sections + `SampleNote`), `SampleNote` ("Sample content for a demo store."), `MapPlaceholder` (drawn map, links to Google Maps; no iframe).
  - `components/Accordion.tsx`: `AccordionItem` on native `<details>` (used by FAQ and `ProductAccordions`).
  - `components/account/`: `AuthShell` (split layout: editorial photo + Sign in / Create account tabs), `AuthForms` (`LoginForm`, `RegisterForm`), `AccountFrame` (eyebrow, title, Overview / Orders tabs, sign out; plus `StatusBadge`, `formatOrderDate`), `ProfileForms` (`NameForm`, `PasswordForm`). `components/AccountMenu.tsx`: the navbar account dropdown (`ACCOUNT_LINKS`, shared with the mobile menu).
  - `components/checkout/`: `CheckoutView` (order review + "Pay securely", calls the server action), `ClearCartOnSuccess`.
  - `components/store/`: cart and wishlist (see **Cart and wishlist store** below): `StoreProvider`, `store.ts`, `MiniCart`, `CartLineItem` (+ `QuantityStepper`, `AnimatedNumber`), `ShippingProgress`, `CartView`, `WishlistView`, `PageIntro`.
  - `components/home/`: home page sections.
  - `components/shop/`: `ShopCard` (the /shop card, see **Shop grid and photography**), `CategoryTabs` (All / Necklaces / Earrings / Rings / Bangles, links that set `category`), `FilterBar` (sticky; desktop dropdowns), `FilterDrawer` (mobile, edits a draft until Apply), `ActiveFilters` (chips), `AnimatedGrid` (row-by-row scroll reveal, `full` items span all columns, `resetKey` replays the entrance), `EditorialBreak` (Bridal Edit banner), `ShopEnd` (`ShowingCount`, `CustomDesignBand`), `ShopNavigation` (a shared transition, so the grid dims while results load), skeletons, and `grid.ts` (plain module: `SHOP_GRID`, `GRID_CLASSES` for the wishlist, tab constants, shared by live UI and skeletons).
  - `components/product/`: `ProductGallery` (thumbnails, cursor-follow zoom), `Lightbox`, `ProductPurchase` (variant pills, Add to Cart, wishlist heart, WhatsApp), `ProductAccordions` (native `<details>`), `TrustStrip`, `ProductSkeleton` (exports `PRODUCT_GRID`, shared with the page).
- **Server components by default.** Client components only for interaction and motion. Server-rendered cards can be passed into client wrappers as `ReactNode` props (see `AnimatedGrid`). Never import a constant from a `"use client"` file into a server file; put shared constants in a plain module.
- Overlays (drawer, lightbox, toast, mini cart) render through `createPortal(document.body)`, gated by `useIsClient()` (`lib/use-is-client.ts`). Sticky and blurred ancestors would otherwise trap `position: fixed`. Modal panels use `useModal(open, onClose, panelRef, initialFocusRef)` (`lib/use-modal.ts`): Escape, Tab trap, scroll lock without layout shift, focus restore.
- Hover effects (image zoom, second-image reveal, tile reveal) are pure CSS `group-hover`, so cards stay server components.

## Brand tokens (defined in `app/globals.css` `@theme`)

| Token            | Hex       | Use                                         |
| ---------------- | --------- | ------------------------------------------- |
| `cream`          | `#FAF7F2` | Page background                             |
| `ivory`          | `#F3EEE5` | Image placeholders, soft panels             |
| `maroon`         | `#5A1A2B` | **Primary**: primary buttons, italic accents |
| `maroon-deep`    | `#45121F` | Primary hover                               |
| `gold`           | `#B8924A` | **Accent**: labels, hairlines, icons, badges |
| `gold-soft`      | `#D4B77F` | Gold on dark backgrounds                    |
| `charcoal`       | `#1F1B1A` | Body text                                   |
| `muted`          | `#6F6661` | Secondary text                              |
| `line`           | `#E8E1D6` | Borders and dividers                        |
| `ink`            | `#14100F` | Dark sections (announcement bar, testimonials, footer) |

Use the Tailwind names (`bg-cream`, `text-maroon`, `border-line`, ...). Never introduce off-palette colours.

## Typography

- **Playfair Display** (`font-serif`, via `next/font`, normal and italic) for all headings: large, weight 400, generous line height. Italic Playfair in `maroon` (on light) or `gold-soft` (on dark) highlights a key phrase.
- **Inter** (`font-sans`) for body text, sized about 0.95rem, relaxed or loose leading, `text-muted` for supporting copy.
- Labels: the `eyebrow` utility (about 11px, uppercase, `0.28em` tracking), usually gold, often led by a short hairline.
- Wordmark: "MUNDKE JEWELS" in spaced serif caps (about `0.3em` tracking).
- Type scale: section titles about `text-[2.25rem]` on mobile up to `lg:text-[3.5rem]`; hero headline `clamp(2.4rem, 4.6vw, 4.5rem)`.

## Routes

| Route | What it is |
| --- | --- |
| `/` | Home: hero, brand statement, categories, New Arrivals, Bridal Edit, Bestsellers, promise strip, testimonials, Instagram grid |
| `/shop` | The Collection: centred header (eyebrow, title, gold ornament, intro, live count), category tabs, sticky filter bar, grid with an editorial break, "Showing X of Y" line, dark custom-design band. Filters live in the URL: `category`, `metal`, `occasion`, `price`, `sort` (`featured`, `new`, `price-asc`, `price-desc`) and `q` (text search on name, material, metal, category). The navbar search submits to `/shop?q=` |
| `/product/[slug]` | Product page: breadcrumb, gallery + lightbox, sticky info column, accordions, trust strip, "Complete the look". Unknown slugs return a real 404 via `proxy.ts` |
| `/cart` | Bag: lines (stepper, remove with Undo toast) left, sticky Order Summary right (subtotal, shipping free ≥ ₹10,000 else ₹499, estimated total, "Taxes included", progress line, trust marks). Stacked on mobile |
| `/wishlist` | Saved pieces as `ProductCard`s with "Move to Bag" (sized pieces go to their product page to pick a size) and Remove (Undo) |
| `/checkout` | Order review (items, subtotal, shipping, total, "Taxes included") and "Pay securely" → `createCheckoutSession` → Stripe Checkout. Client component reading the store |
| `/checkout/success` | `?session_id=`: retrieves the session from Stripe; paid → thank-you (order number, pieces, total, delivery address) and the bag is cleared once per session; unpaid → gentle message, bag untouched |
| `/api/webhooks/stripe` | Stripe webhook (POST, raw body, signature verified); sends the order emails |
| `/dev/emails` | **Dev only** (404 in production): previews of every email, `?template=<name>` (HTML) and `&format=text` |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | See **SEO** below |
| `/bridal` | Full-width hero, story, "The Bridal Edit" (occasion = Bridal from MongoDB, centred wrapping row, streamed in Suspense), bridal services, "Book a private viewing" → `/contact`. Navbar "Bridal", the home hero and the home Editorial Banner link here |
| `/about` | Story since 1987, `#craftsmanship` (karigars, techniques), `#certification` (BIS HUID, IGI), values, timeline 1987 → 2026, closing CTA |
| `/contact` | Map placeholder, address, phone, email, WhatsApp, hours (from `CONTACT`), contact form |
| `/custom-design` | "Create your own piece": split hero, Consult / Design / Craft / Deliver steps, commission form (no uploads: optional reference link) |
| `/faq` | Grouped accordions with anchors `#orders`, `#delivery`, `#sizing` (Indian ring sizes 8–20, bangle sizes 2.4–2.10), `#certification`, `#care`, `#bespoke` |
| `/shipping-returns`, `/privacy`, `/terms` | `PolicyPage`s. `/shipping-returns#lifetime-exchange` is linked from the footer |
| `/login`, `/register` | Split layout (photo left, form right; stacked on phones) with Sign in / Create account tabs. Signed in → redirected to the safe `callbackUrl` or `/account` (proxy) |
| `/account` | Profile (name, email, client since), orders summary, edit name, change password |
| `/account/orders`, `/account/orders/[orderNumber]` | The client's **paid** orders (pending/abandoned ones are hidden); detail with pieces, totals, status timeline, delivery address. Signed out → 307 to `/login?callbackUrl=…`; not yours → 404 |
| `/api/auth/[...nextauth]` | Auth.js route handlers |

Filter slugs: categories `necklaces`, `earrings`, `rings`, `bangles`; metals `gold-22k`, `gold-18k`, `diamond`, `platinum`, `silver`; occasions `bridal`, `festive`, `daily-wear`, `gifting`; prices `under-25k`, `25k-1l`, `1l-3l`, `above-3l`.

## Shop grid and photography

- **Card** (`components/shop/ShopCard.tsx`, server): 4:5 `bg-ivory` frame; both photos `object-cover mix-blend-multiply` with a slight `saturate(1.05) sepia(0.06)`, so light-grey studio backgrounds melt into the ivory. With a mouse (`can-hover` variant, defined in `globals.css`): the first photo cross-fades to the second over 700ms with a 2.2s zoom to 1.03, the thin heart (`WishlistButton variant="bare"`) fades in, and from lg a slim cream "View piece" bar slides up. Touch screens always show the heart and never the bar. Below the frame, centred: metal (tiny tracked caps, muted), name (Playfair 17/19px), price (`formatPrice`, tabular numerals).
- **Labels**: tiny gold tracked "New" text, no background; never "Bestseller" in the grid; at most one per card and `MAX_LABELS` (3) per page (the first new pieces in the current order). The shared `ProductCard` (home rows, bridal, wishlist) keeps its own style.
- **Grid** (`SHOP_GRID`): 2 / 3 (md) / 4 (lg) columns, gaps 16/24 → 32 → 40px across, 48–64px between rows, `grid-flow-row-dense` so the card after a full-width banner back-fills the hole on 3 columns. Skeletons (`ShopCardSkeleton`, tab and bar placeholders) use the same classes.
- **Editorial break**: only when no filter or search is active (sort is fine) and there are more than 8 results, after the 8th card, spanning all columns; ~360px tall from md, stacked on phones; links to `/bridal`.
- **Motion**: cards fade and rise 24px over 0.6s, 60ms apart along each row; the grid re-mounts (`resetKey = shopHref(filters)`) so the entrance replays after a filter change. Reduced motion: no movement.
- **Filter bar**: hairline `border-y`, sticky under the navbar on `cream/85` blur. Controls are charcoal, grow a gold underline from the left on hover, and are gold when open or active; active facets read "Metal (1)", sort shows its value after a hairline ("Sort | Featured"). Nothing else in the bar is gold.
- **Photography rule**: a product's **first** image (the grid image) is a light, neutral shot (white or very light grey, the piece the only subject, or a light on-body shot when no studio photo exists). Dark, moody, coloured or prop-heavy shots go second (hover) or into editorial banners. Check new photos visually, add each to `lib/blur-map.ts`, update `scripts/seed-data.ts`, run `npm run seed` (lists can lag about a minute behind the `"use cache"` lifetime). Still dark today (no free light Unsplash match): Rani Temple Necklace, Emerald Lumière Pendant.

## Header and hero geometry

- CSS variables in `globals.css`: `--announce-h` (32px), `--nav-h` (76px), `--header-h` (their sum). Pages offset their first section with `pt-[calc(var(--header-h)+…)]`. Sticky elements use `top-[var(--nav-h)]`, because the announcement bar slides away on scroll.
- **Navbar** (`components/Navbar.tsx`, client): 3-column grid `[1fr_auto_1fr]`, so the logo is always truly centred (≥ 109px clear space each side from lg; 130px at 1440+).
  - Left (lg+): "Collections" (hover/click mega-menu: intro column + 4 category cards with images; categories come from `getCategories()` in the root layout), "Bridal", "Heritage" (`primaryNav` in `lib/navigation.ts`). Links: `eyebrow` 0.66rem, tracking 0.2em, gold `link-underline` growing from the left.
  - Centre: "MUNDKE JEWELS" (Playfair, 0.32em tracking with matching `pl` for optical centring), a 40px gold hairline, then "EST. 1987". Scales to 0.88 over 400ms once scrolled.
  - Right (lg+): Search, Account, Wishlist, Bag. Below lg: hamburger left, logo centre, bag right; search, account and wishlist live in the slide-in menu.
  - Over the home hero (scroll ≤ 80px) it is fully transparent with a soft top scrim. Past 80px: cream (96%) with blur, a thin `gold/30` bottom hairline, and the announcement bar slides up. Solid cream while a menu or panel is open.
  - Bag badge and wishlist badge come from the store: hidden at 0 and before hydration; the bag badge bounces on every add (`bagPulse`). The bag icon opens the mini cart.
- `AnnouncementBar` (client) receives `gold` (a promise of `GoldQuote | null` from the root layout, never awaited there). Without a quote: both messages side by side from `sm`, cross-fading on phones every 4.5 s (as before). With one: phones cycle message 1 → message 2 → compact gold ("Gold today 22K ₹X/g · 24K ₹Y/g"); sm–xl alternate "both messages" ↔ full ticker; xl+ shows one row (messages | ticker). Ticker: still gold dot, tabular numerals, "Updated HH:MM" (IST), disclaimer tooltip on hover/focus/tap (portal, rotation pauses). The bar height stays `--announce-h`; verified no overflow from 360 to 1920 px.
- **Hero** (`components/home/Hero.tsx`): `mt-[var(--announce-h)]` + `min-h-[calc(100svh-var(--announce-h))]`, copy anchored lower-left, then a centred scroll indicator (md+, fades out by 90px of scroll) and a 3-item trust strip above a faint gold hairline.
  - Image: a `<picture>` built with `getImageProps({ unoptimized: true })` (local, pre-sized files served as-is, `fetchPriority="high"`). Phones **and portrait tablets** (`PORTRAIT_MEDIA`, kept in step with the `tab-portrait` variant) get `hero-mobile.jpg` (jewellery in the top third); everything else gets `hero.jpg`. Above 1700px the frame runs 8% past the right edge to keep the jewellery clear of the headline.
  - Overlays: left-to-right scrim (0.8 → 0.45 at 40% → 0 at 75%) on landscape md+, bottom-up scrim on phones/portrait tablets, a light bottom gradient, a radial vignette and 4% SVG film grain.
  - Motion: 12s settle-in zoom 1.05 → 1, parallax ≤ 40px for image and copy, staggered rise of the copy; all disabled under reduced motion.
  - Type: headline `clamp(2.4rem, 4.6vw, 4.5rem)`, leading 1.08, 3 lines; subtext 17px, 44ch, cream/80.
  - Custom variants in `globals.css`: `short` (md+ and height ≤ 800px, tighter rhythm, e.g. 1366×768), `short-phone` (phones ≤ 768px tall: smaller copy, image lifted 24px), and phones ≤ 700px tall hide the subtext.
  - Re-verify at 1920×1080, 1440×900, 1366×768, 768×1024, 390×844 (plus 360×740 and 375×667) at scroll 0 and 200 after any hero or header change: logo centred, no overlaps, jewellery never behind the copy.

## Cart and wishlist store

- **Model** (`lib/cart.ts`, plain module): `CartLine` stores only `productId`, `slug`, `size?`, `metal?`, `quantity`. Names, prices and images are looked up at render time from the catalogue, never stored. Line key = `productId|size|metal` (`lineKey`); adding the same combination increments the quantity, capped at `MAX_QUANTITY` (5). Money is whole rupees everywhere; `toPaise()` is the single conversion point (for Stripe). `shippingFor(subtotal)`: free at ≥ ₹10,000 (`FREE_SHIPPING_THRESHOLD`), else ₹499. `storeReducer` is pure; `parseCart` / `parseWishlist` validate untrusted stored data.
- **localStorage keys**: `mundke.cart.v1` (array of `CartLine`), `mundke.wishlist.v1` (array of product ids, newest first). Bump the version suffix if the shape changes.
- **Runtime** (`components/store/store.ts`): a tiny external store (reducer + `dispatch`) read through `useSyncExternalStore`. The server snapshot is empty, so SSR and hydration always match; saved state appears right after mount. Other tabs sync through the `storage` event.
- **`StoreProvider`** (in the root layout, receives the **promise** from `getCatalogSnapshot()`, not awaited, so the layout's shell never waits for MongoDB; `ready` stays false until both the saved bag and the catalogue are in; a rejected catalogue falls back to empty): exposes `useStore()` with `ready` (false until mounted: render counts, skeletons, saved state only when true), resolved `lines`, `cartCount`, `subtotal`, `shipping`, `wishlist`, `wishlistIds`, `bagPulse`, and actions `addToCart` (opens the mini cart and bounces the badge), `setQuantity`, `removeLine` (Undo toast restores the line at its position), `toggleWishlist`, `removeFromWishlist` (Undo), `moveToBag`, `openMiniCart` / `closeMiniCart`, and a shared `notify(message, action?)` toast.
- **MiniCart** (`components/store/MiniCart.tsx`): right-hand drawer with lines, steppers, remove, free-shipping progress, subtotal, "View Bag" + "Checkout", and an empty state. Escape closes, focus is trapped, the page behind does not scroll.
- Add to Cart (`ProductPurchase`) requires a size when the product has `sizes`. Hearts (`WishlistButton` on cards, the product page heart) fill gold when saved and toast.

## Data layer, orders and payments

- **Env vars** (names only; values live in `.env.local` / `.env` locally and in Vercel, never in git or logs): `MONGODB_URI`, `AUTH_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL`, `GOLD_API_KEY`, plus the non-secret `ALLOW_INDEXING`, `GOLD_API_PROVIDER`, `GOLD_REFRESH_MINUTES`. `.env.example` lists them; `.gitignore` ignores `.env*` except `.env.example`.
- **Connection** (`lib/db.ts`): `dbConnect()` caches the connection promise on `globalThis` (hot reload / warm serverless reuse), throws a clear error if `MONGODB_URI` is missing, takes the database name from the URI and falls back to `mundke-jewels` when the URI has no path.
- **Models** (`models/`, each guarded with `models.X ?? model(...)`):
  - `Product`: `_id` is a stable string (`mj-n-001`) so saved bags survive reseeds; slug (unique), name, category, price (whole ₹), metal, occasion, material, weight, purity, description, images (src/alt/blurDataURL), optional `sizes` / `metalOptions`, **`isNewArrival`** (not `isNew`: reserved by Mongoose documents), isBestseller, stock (default 10), `rank` (catalogue order; "Featured" sort and tie-breaker), timestamps. Indexes: slug, category, metal, occasion, price.
  - `Order`: orderNumber (`MJ-2026-0001`, from `Counter`), stripeSessionId (unique), status `pending | paid | shipped | delivered | cancelled`, customer {name, email, phone}, shippingAddress, items[] **snapshot** (productId, slug, name, image, size, metal, unitPrice, quantity), subtotal, shipping, total, amountPaid, currency `inr`, paidAt, optional `userId` (indexed; set at checkout when signed in, or on registration), timestamps. Also indexed on `customer.email`.
  - `User`: name, email (unique, lowercase), `passwordHash` (`select: false`: never returned unless asked for with `+passwordHash`), timestamps.
  - `Subscriber`: email (unique, lowercase), createdAt.
  - `Enquiry`: type `contact | custom-design`, name, email (lowercased), phone?, message, and for custom design pieceType, metal, budgetRange, occasion?, neededBy (Date), referenceLink?; status `new | replied`; timestamps. `Counter`: atomic per-year order sequence.
- **Seed**: `npm run seed` (`scripts/seed.ts`, tsx, loads env like Next via `@next/env`). Upserts the 16 products in `scripts/seed-data.ts` by slug (stock only set on insert), syncs indexes, prints inserted / updated / unchanged counts. Nothing in the app imports the seed data.
- **Reads and the build**: every accessor first `await connection()` (so `next build` never touches MongoDB: it needs no secrets and no network), then calls a `"use cache"` query (`cacheLife("minutes")`, `cacheTag("products")`). Pages that show products keep their static parts in the shell and stream the data inside Suspense (home rows: `ProductRow` accepts a promise; `/shop`; `/product/[slug]`, which has **no `generateStaticParams`**: every slug gets the prerendered skeleton, then streams). Catalogue edits show up within minutes; checkout always reads fresh.
- **Database outage**: product sections read through `catalogueOrNull(read, label)` (`lib/products.ts`: logs, returns null, rethrows Next's own signals with `unstable_rethrow`) and render `CatalogueUnavailable` in place of the grid, so `/`, `/shop` and `/bridal` stay up; the root layout's catalogue snapshot resolves to `[]`. Never `.catch()` a data promise without `unstable_rethrow`: it swallows the prerender signal.
- **Real 404s**: `proxy.ts` (Node runtime) checks `lib/product-lookup.ts`, an in-memory slug set refreshed from MongoDB every 5 min (or on a miss, at most every 10 s). If MongoDB is unreachable it lets the request through instead of 404ing real products.
- **Checkout** (`lib/actions/checkout.ts`, server action `createCheckoutSession(lines)`): accepts only productId / size / metal / quantity (everything else is dropped), merges duplicates, clamps quantity 1–5, re-reads products from MongoDB, rejects unknown, out-of-stock or over-stock pieces and invalid sizes/metals with a friendly `{ error }`, computes subtotal + `shippingFor()` on the server, refuses totals over Stripe's ₹9,99,999.99 cap, creates the session (`mode: payment`, INR, unit amounts via `toPaise()`, shipping as its own line, product image, size · metal as description, India shipping address, phone, 30-min expiry, `metadata.orderNumber`), creates the **pending** Order, then `redirect(session.url)`.
- **More models**: `GoldRate` (`_id: "latest"`: `inrPerGram24k`, provider, `quotedAt`, `fetchedAt`, `lastAttemptAt`, `lastError`), the shared cache for the gold price. `Order` also has `emailSentAt` and `ownerNotifiedAt`.
- **Stock**: `markOrderPaid` runs in one MongoDB **transaction**: the conditional `pending → paid` update, then `$inc: { stock: -quantity }` per line and a clamp of anything below 0 back to 0. A replay finds the order already paid and changes nothing, so stock drops exactly once. The webhook then calls `revalidateTag("products", { expire: 0 })` (also when the success page reconciled first). The product page shows "Only X left" at stock ≤ 3 (`LOW_STOCK`) and a disabled "Sold out" button at 0, with a link to `/custom-design`.
- **Enquiries** (`lib/actions/enquiry.ts`): whitelisted fields → honeypot filled ⇒ fake success, nothing saved → zod (first message per field, values echoed) → rate limit 5 per 10 min per IP and form (counted only for valid submissions) → `Enquiry.create` → `notifyOwnerOfEnquiry` (errors logged, never lose the enquiry).
- **Webhook** (`app/api/webhooks/stripe/route.ts`; no `runtime` export, which Cache Components forbids, Node is the default): `request.text()` + `constructEvent` with `STRIPE_WEBHOOK_SECRET`; `checkout.session.completed` / `async_payment_succeeded` re-retrieve the session (consistent API version) and `markOrderPaid`; `checkout.session.expired` → `markOrderCancelled`. Transitions (`lib/orders.ts`) are conditional updates on `status: "pending"`, so replays change nothing. 400 for bad signatures, 500 on processing errors (Stripe retries).
- **Success page** reconciles too (`markOrderPaid`, idempotent) so an order shows as paid even if the webhook is late. It calls `connection()` before touching Stripe. No confirmation email is sent, so the page doesn't promise one.
- **Newsletter**: `lib/actions/newsletter.ts` (`useActionState` in `NewsletterForm`): validates, upserts into `subscribers`, duplicates are silently treated as success.
- **Demo notice**: `components/TestModeNote.tsx` (footer + /checkout). Remove with `SHOW_TEST_MODE_NOTE = false`.
- **Local payments**: `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired --forward-to localhost:3000/api/webhooks/stripe` (this CLI version requires `--events`); replay with `stripe events resend <evt_id>`; put its `whsec_…` in `.env.local`, card `4242 4242 4242 4242`.
- **Deploying to Vercel** (full launch checklist in README): set every env var from `.env.example` (a fresh `AUTH_SECRET`; `NEXT_PUBLIC_SITE_URL` = production origin, no trailing slash); add a Stripe webhook endpoint `https://<domain>/api/webhooks/stripe` with the 3 events and use its signing secret; allow Vercel in Atlas Network Access (`0.0.0.0/0` or the Vercel integration); seed the production database once. Details in README.

## Email

- Env: `RESEND_API_KEY`, `EMAIL_FROM` (default `Mundke Jewels <onboarding@resend.dev>`; the test sender and an unverified account only deliver to the Resend account's own address, so verify a domain and set `EMAIL_FROM` to an address on it to email customers), `OWNER_EMAIL`.
- No `RESEND_API_KEY`: in development every email is written to `.email-outbox/` (gitignored) and counts as sent, so flows can be tested end to end; in production it is skipped and logged.
- **Order emails** (`sendOrderEmails`, called by the webhook whenever the order is paid, `updated` or `unchanged`): customer confirmation and owner notification, each **claimed** first with a conditional update (`emailSentAt` / `ownerNotifiedAt` must not exist), so replays and concurrent deliveries send nothing; a failed send releases its claim so a later delivery retries. Resend idempotency keys (`order-confirmation/<orderNumber>`, `owner-order/<orderNumber>`, `enquiry/<id>`, `welcome/<userId>`) are a second guard. The webhook waits at most 8 s for email and always answers 200 for it.
- "View your order": `orderUrl()` → `/account/orders/<orderNumber>` when the order has a `userId`, else `/checkout/success?session_id=…`.
- **Welcome email**: sent once by `registerAction` after the account is created (idempotency key `welcome/<userId>`); a failure is logged and never blocks sign-up.
- `EMAIL_FROM` on a webmail domain (gmail, outlook, …) can never be verified in Resend: `emailFrom()` warns once and falls back to `onboarding@resend.dev`.
- Templates: table layout, inline styles, fluid to 600 px (no media queries needed), Georgia fallback for Playfair, product photos as Unsplash JPEG crops, every dynamic value escaped with `esc()`, a real text version, footer with the demo note.
- Logs mask addresses (`maskEmail`). Never log keys or full addresses.

## Accounts

- `auth.ts` (root): `NextAuth({ trustHost: true, session: jwt 30 days, pages.signIn: "/login" })`. Credentials `authorize` validates with zod, reads the user with `+passwordHash` and always runs a bcrypt compare (a dummy hash for unknown emails, so timing doesn't reveal accounts). The JWT carries id, name, email; `trigger: "update"` refreshes the name. Exports `handlers`, `auth`, `signIn`, `signOut`, `updateSession`, `BCRYPT_COST`, and `currentUser()`, which calls `await connection()` first (Auth.js uses crypto, which must not run during prerender).
- `lib/account.ts` (plain module): zod `loginSchema`, `registerSchema` (password ≥ 8 with a letter and a digit), `nameSchema`, `passwordChangeSchema`; `safeCallbackUrl()` (same-site paths only, never `//` or a full URL; fallback `/account`); `firstName()`, `AccountFormState`, `STATUS_LABEL`.
- `lib/actions/auth.ts` (server actions): `loginAction` (10 per 10 min per IP, 5 per 10 min per email; one neutral message for any failure), `registerAction` (honeypot, 5 per hour per IP, a duplicate email gets a neutral message, then links earlier paid orders with the same email, sends the welcome email and signs in), `signOutAction`, `updateNameAction`, `changePasswordAction` (5 per 15 min).
- `lib/account-orders.ts`: `listOwnOrders(userId)`, `findOwnOrder(userId, orderNumber)`. Every query is scoped by `userId` and requires `paidAt`; order numbers must match `MJ-YYYY-NNNN`.
- Protection: `proxy.ts` (wrapped in `auth()`) redirects signed-out `/account/*` to `/login?callbackUrl=…` and 404s an order that isn't the user's; the account pages check again on the server (defence in depth).
- Navbar: the account icon links to `/login` when signed out; signed in it shows the first name with a dropdown (Overview, Orders, Sign out). The mobile menu has the same links. The layout passes `account` as an unawaited promise.
- Checkout: signed in, `/checkout` shows "Checking out as …", the order gets `userId`, and Stripe gets `customer_email`. Guests check out as before. The cart lives in localStorage, so it survives sign-in and sign-up.
- Not built yet: password reset (the login page points to the concierge), email verification, invalidating other sessions after a password change.

## Gold price

- Provider: GoldAPI.io (`GET https://www.goldapi.io/api/XAU/INR`, header `x-access-token`) by default; `GOLD_API_PROVIDER=metalpriceapi` switches to MetalpriceAPI (rates in ounces per rupee, converted). INR per troy ounce → per gram ÷ 31.1034768; 22K = 24K × 22/24, 18K = × 18/24. Implausible values (unit mix-ups) are rejected.
- Budget: MongoDB `goldrates` is the shared cache; the API is called only when the stored rate is older than `GOLD_REFRESH_MINUTES` (default 60), failures are retried at most every 10 min, and a `"use cache"` layer sits in front (`cacheTag("gold")`, lifetime set per outcome). The build never calls it (`connection()` first).
- Fallbacks: no key / API error / network down → last stored rate (`stale: true`, tooltip says "last available"); nothing stored or no database → `null`, and the UI hides the gold price. Gold problems are logged at info level only.
- Product page: `GoldValue` (async, in its own Suspense inside the Product Details list) shows "Gold value today" for Gold 22K/18K and diamond-in-gold pieces, labelled indicative. It hides itself when the gold value reaches 92% of the price (the catalogue price predates the rate) and logs which piece to reprice.

## SEO

- Root `metadata` (`app/layout.tsx`): `metadataBase` from `SITE_URL`, title template `%s | Mundke Jewels`, description, Open Graph, Twitter `summary_large_image`, robots from `ALLOW_INDEXING`. **No canonical in the root** (it would be inherited); pages set theirs through `pageMetadata()`.
- A page-level `openGraph` replaces the root one (file-based image included), so `pageMetadata()` always sets the image: the brand card `/opengraph-image` by default, or the one passed in. Products pass `/product/<slug>/opengraph-image` (generated per product: photo, name, price; dynamic). Product `generateMetadata` description = price · material · description; the page renders Product JSON-LD.
- Generated files: `app/opengraph-image.tsx`, `app/twitter-image.tsx` (cream, wordmark, gold hairline), `app/icon.tsx` (`/icon/32`, `/icon/192`, `/icon/512` via `generateImageMetadata`), `app/apple-icon.tsx` (gold "M" on maroon), `app/manifest.ts`. `app/favicon.ico` is the 32px monogram PNG in an ICO wrapper; regenerate it if the monogram changes.
- `app/sitemap.ts`: static pages, the four category views and every product slug from MongoDB (dynamic; if the database is down it still lists static pages; the catch uses `unstable_rethrow`). `app/robots.ts`.
- `ALLOW_INDEXING` (env, default unset): unless exactly `"true"`, robots.txt is `Disallow: /` and every page carries `noindex, nofollow`. Cart, wishlist, checkout, success, login and 404 are always `noindex`.
- `app/not-found.tsx` (404 with search, category links, concierge link) and `app/error.tsx` (`{ error, retry }`, shows `digest` as a reference) in the house style.

## Luxury UI principles

- **Quiet luxury** (Tiffany, Cartier, Tanishq premium lines): calm, elegant, confident. Nothing busy, nothing cheap, no discount-shouting.
- **Space**: generous whitespace (`py-24` to `py-48` sections), `container-luxe` gutters, large full-bleed imagery, asymmetric editorial layouts where they help (e.g. staggered category tiles).
- **Lines, not boxes**: thin gold `hairline` dividers and `border-line` rules. **No heavy shadows, almost no border radius** (only round count badges).
- **Motion** (framer-motion, ease `[0.22, 1, 0.36, 1]` / `ease-[var(--ease-luxe)]`, 500 to 900ms, slower for image zooms): wrap section content in `FadeIn` for slow fade-and-rise on scroll; hero has a slow 12s settle-in zoom plus parallax; product images zoom on hover and a second image fades in; links use the `link-underline` utility; routes cross-fade via `app/template.tsx`. **Always respect `prefers-reduced-motion`** (`MotionConfig reducedMotion="user"`, `useReducedMotion`, CSS media query).
- **Details**: the fixed navbar is transparent over the home hero and turns cream with a gold hairline after 80px of scroll (the announcement bar slides away); thin gold scrollbar; gold `::selection`; smooth anchor scrolling; 1px gold `:focus-visible` outline.
- **Imagery**: warm, softly lit jewellery photography from `images.unsplash.com`, always through `next/image` with `fill` + an aspect-ratio wrapper, an accurate `sizes`, and a blur placeholder, so nothing jumps or stretches. Check new photos visually before using them.
- **Copy**: refined and Indian-rooted (karigars, kundan, temple work, BIS hallmark, IGI certification). Prices are realistic and formatted in Indian style.
- **Buttons**: 56px tall (`h-14`), uppercase `eyebrow` text; slow (700ms) hover. Text links use `link-underline` with a gold underline (`[--underline-color:var(--color-gold)]`). Variant selectors are rounded pills (the one place besides badges that is round). Store actions confirm through the shared `notify()` toast (with an optional action such as Undo); standalone components can still use `useToast()`.
- **Accessibility**: semantic landmarks, one `h1` per page, descriptive alt text (decorative duplicates use `alt=""`), labelled icon buttons, `aria-pressed` on toggles and pills, keyboard-operable menus, drawers and lightbox (Escape closes; focus moves in and back), skip link. **Tap targets are at least 44×44px on mobile** (`size-11` / `min-h-11`).

## Roadmap

1. Done: home page, site shell and placeholders.
2. Done: `/shop` with URL-driven filters, search and sort.
3. Done: `/product/[slug]` with gallery, lightbox, variants and accordions.
4. Done: header and HD hero redesign; client-side cart and wishlist (localStorage), mini cart, `/cart`, `/wishlist`, `/checkout` placeholder.
5. Done: MongoDB/Mongoose catalogue, orders and subscribers; Stripe Checkout (test mode) with webhook, success page and newsletter.
6. Done: real content pages (`/bridal`, `/about`, `/contact`, `/custom-design`, `/faq`, policies), enquiry forms, SEO (metadata, share images, icons, sitemap, robots, JSON-LD), 404/error pages, stock decrement on payment, reduced-motion hydration fix.
7. Done: transactional email (order confirmation, owner order and enquiry notifications, welcome template, dev previews); gold price ticker and "Gold value today".
8. Done: accounts (Auth.js credentials, `/login`, `/register`, `/account`, order history with ownership checks, orders linked by user and by email on sign-up, welcome email); deployment readiness pass (outage-proof product sections, mobile tap targets, README launch checklist).
9. Next: password reset and email verification (then order linking by email becomes safe without a paid order); shipping notification email; shared rate-limit store; admin (enquiries, orders, stock); reprice gold-heavy pieces to the current gold rate; light first photos for Rani Temple Necklace and Emerald Lumière Pendant.

## Workflow

- End-to-end testing locally: `next start` on a spare port with `stripe listen --events … --forward-to localhost:<port>/api/webhooks/stripe`; in Git Bash prefix `stripe get|post /v1/...` with `MSYS_NO_PATHCONV=1` (otherwise the path is rewritten). Stripe Link may ask for a code on Checkout for a known email: choose "Pay without Link" (sandbox code 000000).
- `npm run dev`, `npm run lint`, `npm run build`, `npm run seed`. Keep lint and build at zero errors and zero warnings. The build must keep working with no database (verify with an unreachable `MONGODB_URI` set in the shell).
- **Never print, log or commit secret values** (the secret env vars above); refer to them by name only.
- After `next.config.ts` changes or new routes, run `npx next typegen` before `tsc` so `PageProps<...>` route types exist.
