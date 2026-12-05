import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense, type ReactNode } from "react";
import FadeIn from "@/components/ui/FadeIn";
import ActiveFilters from "@/components/shop/ActiveFilters";
import AnimatedGrid from "@/components/shop/AnimatedGrid";
import CategoryTabs from "@/components/shop/CategoryTabs";
import EditorialBreak from "@/components/shop/EditorialBreak";
import FilterBar from "@/components/shop/FilterBar";
import { SHOP_GRID } from "@/components/shop/grid";
import ShopCard from "@/components/shop/ShopCard";
import { CustomDesignBand, ShowingCount } from "@/components/shop/ShopEnd";
import { PendingFade, ShopNavigationProvider } from "@/components/shop/ShopNavigation";
import { ShopResultsSkeleton } from "@/components/shop/ShopSkeleton";
import { activeFilterCount, CATEGORY_OPTIONS, parseShopFilters, shopHref } from "@/lib/catalog";
import CatalogueUnavailable from "@/components/ui/CatalogueUnavailable";
import JsonLd from "@/components/ui/JsonLd";
import { catalogueOrNull, getProducts, queryProducts } from "@/lib/products";
import { breadcrumbJsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "The Collection",
  description:
    "Shop BIS hallmarked gold, IGI certified diamonds and bridal jewellery from Mundke Jewels, Pune: necklaces, earrings, rings and bangles for every occasion.",
  path: "/shop",
});

type SearchParams = PageProps<"/shop">["searchParams"];

/** The editorial banner joins the unfiltered grid after this many cards. */
const BREAK_AFTER = 8;
/** "New" labels on the whole page (the first new pieces in the current order). */
const MAX_LABELS = 3;

/** One query per request, shared by the header count and the grid. */
const loadResults = cache(async (searchParams: SearchParams) => {
  const filters = parseShopFilters(await searchParams);
  const read = await catalogueOrNull(Promise.all([queryProducts(filters), getProducts()]), "shop results");
  // Database unreachable: the header, tabs and filters stay; the grid shows a calm note.
  if (!read) return { filters, products: [], total: 0, unavailable: true };
  const [products, all] = read;
  return { filters, products, total: all.length, unavailable: false };
});

/**
 * The centred editorial header is static (instant navigation); everything that
 * depends on the URL's search params (count, tabs, filters, grid) streams in
 * inside Suspense.
 */
export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <header className="container-luxe flex flex-col items-center pt-[calc(var(--header-h)+3.25rem)] text-center md:pt-[calc(var(--header-h)+4rem)]">
        <FadeIn>
          <p className="eyebrow flex items-center gap-4 text-gold-ink">
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            Fine Jewellery
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          </p>
        </FadeIn>
        <FadeIn delay={0.08}>
          <h1 className="mt-6 text-[2.75rem] leading-[1.05] md:text-6xl lg:text-[4.25rem]">The Collection</h1>
        </FadeIn>
        <FadeIn delay={0.14}>
          <Ornament />
        </FadeIn>
        <FadeIn delay={0.2} className="flex flex-col items-center">
          <p className="max-w-[52ch] text-[0.95rem] leading-relaxed text-charcoal/65">
            Hallmarked gold, certified diamonds and heirloom craft, from everyday chains to bridal sets.
          </p>
          <p className="eyebrow mt-5 text-[0.58rem] tabular-nums tracking-[0.3em] text-muted" aria-live="polite">
            <Suspense fallback={<span className="inline-block h-2 w-16 bg-line align-middle" />}>
              <ResultCount searchParams={searchParams} />
            </Suspense>
          </p>
        </FadeIn>
      </header>

      <Suspense fallback={<ShopResultsSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>

      <CustomDesignBand />
    </>
  );
}

/** A gold hairline with a small diamond at its centre. */
function Ornament() {
  return (
    <div aria-hidden className="my-7 flex items-center gap-3 text-gold-ink md:my-8">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-gold/70" />
      <span className="size-[5px] rotate-45 border border-gold" />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-gold/70" />
    </div>
  );
}

async function ResultCount({ searchParams }: { searchParams: SearchParams }) {
  const { filters, products, unavailable } = await loadResults(searchParams);
  if (unavailable) return null;
  const n = products.length;
  return (
    <>
      {n} {n === 1 ? "piece" : "pieces"}
      {filters.q ? <span className="normal-case tracking-normal"> for “{filters.q}”</span> : null}
    </>
  );
}

async function ShopResults({ searchParams }: { searchParams: SearchParams }) {
  const { filters, products, total, unavailable } = await loadResults(searchParams);
  const showBreak = activeFilterCount(filters) === 0 && products.length > BREAK_AFTER;

  // At most MAX_LABELS "New" labels; Bestseller is never shown in the grid.
  const labelled = new Set(products.filter((p) => p.isNew).slice(0, MAX_LABELS).map((p) => p.id));

  const items: { id: string; node: ReactNode; full?: boolean }[] = products.map((product, i) => ({
    id: product.id,
    node: <ShopCard product={product} label={labelled.has(product.id) ? "New" : undefined} priority={i < 2} />,
  }));
  if (showBreak) items.splice(BREAK_AFTER, 0, { id: "editorial-break", node: <EditorialBreak />, full: true });

  const category = CATEGORY_OPTIONS.find((c) => c.value === filters.category);

  return (
    <ShopNavigationProvider>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "The Collection", path: "/shop" },
          ...(category ? [{ name: category.label, path: `/shop?category=${category.value}` }] : []),
        ])}
      />
      <CategoryTabs filters={filters} />
      <FilterBar filters={filters} count={products.length} />
      <ActiveFilters filters={filters} />

      <div className="container-luxe pb-24 pt-12 md:pb-32 md:pt-16">
        <PendingFade>
          {unavailable ? (
            <CatalogueUnavailable />
          ) : products.length > 0 ? (
            <>
              <h2 className="sr-only">Pieces in the collection</h2>
              <AnimatedGrid items={items} className={SHOP_GRID} resetKey={shopHref(filters)} />
              <ShowingCount shown={products.length} total={total} />
            </>
          ) : (
            <EmptyState clearHref={shopHref({ sort: filters.sort })} />
          )}
        </PendingFade>
      </div>
    </ShopNavigationProvider>
  );
}

function EmptyState({ clearHref }: { clearHref: string }) {
  return (
    <FadeIn className="mx-auto flex max-w-md flex-col items-center py-16 text-center md:py-24">
      <p className="eyebrow text-[0.6rem] text-gold-ink">No pieces found</p>
      <h2 className="mt-6 text-[2rem] leading-tight md:text-[2.5rem]">
        Nothing matches <em className="text-maroon">just yet</em>
      </h2>
      <Ornament />
      <p className="leading-relaxed text-muted">
        Try removing a filter or two, or let our atelier make something just for you.
      </p>
      <Link
        href={clearHref}
        scroll={false}
        className="eyebrow link-underline mt-10 inline-flex min-h-11 items-center text-[0.62rem] text-charcoal [--underline-color:var(--color-gold)]"
      >
        Clear all filters
      </Link>
    </FadeIn>
  );
}
