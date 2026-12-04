import { CATEGORY_TABS, SHOP_GRID, TAB_TEXT, TABS_ROW } from "./grid";

/** Matches ProductCard (home, bridal): 4:5 image, label, name, price. */
export function ProductCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-ivory" />
      <div className="mt-5 flex flex-col gap-3">
        <div className="h-2 w-14 bg-line" />
        <div className="h-4 w-3/4 animate-pulse bg-line/80" />
        <div className="h-3 w-20 bg-line/70" />
      </div>
    </div>
  );
}

/** Matches ShopCard: 4:5 ivory frame, then metal, name and price centred. */
export function ShopCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="aspect-[4/5] animate-pulse bg-ivory" />
      <div className="mt-6 flex flex-col items-center gap-3 md:mt-7">
        <div className="h-2 w-12 bg-line" />
        <div className="h-4 w-3/5 animate-pulse bg-line/80" />
        <div className="h-3 w-16 bg-line/70" />
      </div>
    </div>
  );
}

/** Category tabs + filter bar + grid placeholder, same geometry as the loaded results. */
export function ShopResultsSkeleton({ cards = 8 }: { cards?: number }) {
  return (
    <div aria-busy aria-label="Loading the collection">
      <div aria-hidden className="mt-10 md:mt-12">
        <ul className={TABS_ROW}>
          {CATEGORY_TABS.map((tab) => (
            <li key={tab.label} className={`${TAB_TEXT} flex min-h-11 shrink-0 items-center text-muted`}>
              {tab.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-8 border-y border-line md:mt-10">
        <div className="container-luxe flex h-16 items-center justify-between">
          <div className="flex gap-8">
            {[64, 48, 64, 44].map((w, i) => (
              <div key={i} className="hidden h-2.5 bg-line lg:block" style={{ width: w }} />
            ))}
            <div className="h-2.5 w-24 bg-line lg:hidden" />
          </div>
          <div className="h-2.5 w-16 bg-line" />
        </div>
      </div>
      <div className="container-luxe pb-28 pt-12 md:pt-16">
        <ul className={SHOP_GRID}>
          {Array.from({ length: cards }, (_, i) => (
            <li key={i}>
              <ShopCardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
