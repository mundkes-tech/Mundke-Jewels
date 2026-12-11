import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense, type ReactNode } from "react";
import ActiveFilters from "@/components/shop/ActiveFilters";
import CategoryTabs from "@/components/shop/CategoryTabs";
import CustomDesignBreak from "@/components/shop/CustomDesignBreak";
import EditorialBreak from "@/components/shop/EditorialBreak";
import FilterBar from "@/components/shop/FilterBar";
import ProductCard from "@/components/product/ProductCard";
import { CustomDesignBand, ShowingCount } from "@/components/shop/ShopEnd";
import ShopGrid from "@/components/shop/ShopGrid";
import ShopHeader from "@/components/shop/ShopHeader";
import { PendingFade, ShopNavigationProvider } from "@/components/shop/ShopNavigation";
import { ShopResultsSkeleton } from "@/components/shop/ShopSkeleton";
import { activeFilterCount, CATEGORY_OPTIONS, parseShopFilters, shopHref } from "@/lib/catalog";
import CatalogueUnavailable from "@/components/ui/CatalogueUnavailable";
import FadeIn from "@/components/ui/FadeIn";
import JsonLd from "@/components/ui/JsonLd";
import { categories } from "@/lib/categories";
import type { FilterBasis } from "@/lib/match-filters";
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

/** The Bridal Edit banner joins the unfiltered grid after this many cards, only once there are at least this many results. */
const BREAK_AFTER = 6;
const MIN_FOR_BREAK = 9;
/** The smaller custom-design banner, further down the unfiltered grid. */
const SECOND_BREAK_AFTER = 14;
/** "New" labels on the whole page (the first new pieces in the current order). */
const MAX_LABELS = 3;

/** One query per request, shared by the header and the grid. */
const loadResults = cache(async (searchParams: SearchParams) => {
  const filters = parseShopFilters(await searchParams);
  const read = await catalogueOrNull(Promise.all([queryProducts(filters), getProducts()]), "shop results");
  // Database unreachable: the header, tabs and filters stay; the grid shows a calm note.
  if (!read) return { filters, products: [], basis: [] as FilterBasis[], total: 0, unavailable: true };
  const [products, all] = read;
  const basis: FilterBasis[] = all.map(({ category, metal, occasion, price, name, material }) => ({
    category,
    metal,
    occasion,
    price,
    name,
    material,
  }));
  return { filters, products, basis, total: all.length, unavailable: false };
});

/** Everything on this page depends on the URL's search params (the header photo and copy included), so it all streams in one Suspense boundary. */
export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <Suspense fallback={<ShopResultsSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>

      <CustomDesignBand />
    </>
  );
}

async function ShopResults({ searchParams }: { searchParams: SearchParams }) {
  const { filters, products, basis, total, unavailable } = await loadResults(searchParams);
  const n = products.length;
  const showBreak = !unavailable && activeFilterCount(filters) === 0 && n >= MIN_FOR_BREAK;
  const showSecondBreak = showBreak && n > SECOND_BREAK_AFTER + 2;

  // At most MAX_LABELS "New" labels; Bestseller is never shown in the grid.
  const labelled = new Set(products.filter((p) => p.isNew).slice(0, MAX_LABELS).map((p) => p.id));

  const items: { id: string; node: ReactNode; full?: boolean }[] = products.map((product, i) => ({
    id: product.id,
    // The widest layout switcher setting (4 columns) still only shows 4 cards in the first row.
    node: <ProductCard product={product} label={labelled.has(product.id) ? "New" : undefined} priority={i < 4} />,
  }));
  if (showSecondBreak) {
    items.splice(SECOND_BREAK_AFTER, 0, { id: "custom-design-break", node: <CustomDesignBreak />, full: true });
  }
  if (showBreak) items.splice(BREAK_AFTER, 0, { id: "editorial-break", node: <EditorialBreak />, full: true });

  const category = categories.find((c) => c.slug === filters.category);
  const breadcrumbCategory = CATEGORY_OPTIONS.find((c) => c.value === filters.category);

  return (
    <ShopNavigationProvider>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "The Collection", path: "/shop" },
          ...(breadcrumbCategory ? [{ name: breadcrumbCategory.label, path: `/shop?category=${breadcrumbCategory.value}` }] : []),
        ])}
      />
      <ShopHeader category={category} count={unavailable ? 0 : n} query={filters.q} />
      <CategoryTabs filters={filters} />
      <FilterBar filters={filters} count={n} basis={basis} />
      <ActiveFilters filters={filters} />

      <div className="container-luxe pb-24 pt-7 md:pb-32 md:pt-9">
        <PendingFade>
          {unavailable ? (
            <CatalogueUnavailable />
          ) : n > 0 ? (
            <>
              <h2 className="sr-only">Pieces in the collection</h2>
              <ShopGrid items={items} resetKey={shopHref(filters)} />
              <ShowingCount shown={n} total={total} />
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
      <div aria-hidden className="my-7 flex items-center gap-3 text-gold-ink md:my-8">
        <span className="h-px w-14 bg-gradient-to-r from-transparent to-gold/70" />
        <span className="size-[5px] rotate-45 border border-gold" />
        <span className="h-px w-14 bg-gradient-to-l from-transparent to-gold/70" />
      </div>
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
