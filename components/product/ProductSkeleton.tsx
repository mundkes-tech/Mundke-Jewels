/**
 * Loading state for /product/[slug]. Uses the exact container, grid and
 * aspect ratios of the loaded page so nothing shifts when it streams in.
 */
export default function ProductSkeleton() {
  return (
    <div aria-busy aria-label="Loading piece" className="container-luxe pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      {/* Breadcrumb */}
      <div className="flex h-[2.125rem] items-center gap-3">
        <div className="h-2 w-10 bg-line" />
        <div className="h-2 w-16 bg-line" />
        <div className="h-2 w-28 bg-line" />
      </div>

      <div className={PRODUCT_GRID}>
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-5">
            <div className="flex gap-3 lg:w-20 lg:shrink-0 lg:flex-col">
              <div className="aspect-[4/5] w-16 bg-ivory lg:w-20" />
              <div className="aspect-[4/5] w-16 bg-ivory lg:w-20" />
            </div>
            <div className="aspect-[4/5] w-full flex-1 animate-pulse bg-ivory" />
          </div>
        </div>

        {/* Info column */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="h-2.5 w-32 bg-line" />
          <div className="h-12 w-4/5 animate-pulse bg-line/80" />
          <div className="h-6 w-36 bg-line" />
          <div className="h-px w-full bg-line" />
          <div className="h-20 w-full animate-pulse bg-line/60" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-11 w-16 rounded-full border border-line" />
            ))}
          </div>
          <div className="flex gap-3">
            <div className="h-14 flex-1 bg-line/80" />
            <div className="size-14 border border-line" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Shared with the real page so the skeleton and page cannot drift apart. */
export const PRODUCT_GRID = "mt-4 grid gap-10 md:mt-6 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-20";
