import { CATEGORY_TABS, SHOP_GRID, TAB_TEXT, TABS_ROW } from "./grid";

/** Matches ProductCard: 4:5 ivory frame, then metal, name and price centred. */
export function ProductCardSkeleton({ size = "default" }: { size?: "default" | "large" }) {
  const large = size === "large";
  return (
    <div aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-ivory" />
      <div className="mt-6 flex flex-col items-center gap-3 md:mt-7">
        <div className="h-2 w-12 bg-line" />
        <div className={`h-4 animate-pulse bg-line/80 ${large ? "w-2/3" : "w-3/5"}`} />
        <div className="h-3 w-16 bg-line/70" />
      </div>
    </div>
  );
}

/** The image-led header, tabs, slim filter bar and grid placeholder, same geometry as the loaded results. */
export function ShopResultsSkeleton({ cards = 9 }: { cards?: number }) {
  return (
    <div aria-busy aria-label="Loading the collection">
      <div aria-hidden className="mt-[var(--announce-h)] flex min-h-[32svh] animate-pulse flex-col justify-end bg-ink/90 md:min-h-[38svh] lg:min-h-[40svh]">
        <div className="container-luxe pb-9 pt-[calc(var(--nav-h)+0.75rem)] md:pb-11">
          <div className="h-2.5 w-28 bg-cream/20" />
          <div className="mt-5 h-10 w-64 bg-cream/20 md:h-12 md:w-80" />
          <div className="mt-4 h-2.5 w-72 bg-cream/15" />
        </div>
      </div>
      <div aria-hidden className="mt-7 md:mt-8">
        <ul className={TABS_ROW}>
          {CATEGORY_TABS.map((tab) => (
            <li key={tab.label} className={`${TAB_TEXT} flex min-h-11 shrink-0 items-center text-muted`}>
              {tab.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-7 border-y border-line md:mt-8">
        <div className="container-luxe flex h-14 items-center justify-between">
          <div className="h-2.5 w-20 bg-line" />
          <div className="flex gap-8">
            <div className="h-2.5 w-16 bg-line" />
            <div className="hidden h-2.5 w-24 bg-line md:block" />
          </div>
        </div>
      </div>
      <div className="container-luxe pb-28 pt-7 md:pt-9">
        <ul className={SHOP_GRID}>
          {Array.from({ length: cards }, (_, i) => (
            <li key={i}>
              <ProductCardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
