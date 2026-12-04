"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useTransition, type ReactNode } from "react";

interface ShopNavigationValue {
  /** Navigate to a filtered /shop URL without jumping the scroll position. */
  navigate: (href: string) => void;
  isPending: boolean;
}

const ShopNavigationContext = createContext<ShopNavigationValue | null>(null);

/**
 * Shares one transition between the filter bar, the active-filter chips and
 * the grid, so the grid can soften while new results stream in.
 */
export function ShopNavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = (href: string) =>
    startTransition(() => {
      router.push(href, { scroll: false });
    });

  return <ShopNavigationContext value={{ navigate, isPending }}>{children}</ShopNavigationContext>;
}

export function useShopNavigation(): ShopNavigationValue {
  const ctx = use(ShopNavigationContext);
  if (!ctx) throw new Error("useShopNavigation must be used inside <ShopNavigationProvider>");
  return ctx;
}

/** Wraps the results so they dim gently while a filter change is pending. */
export function PendingFade({ children }: { children: ReactNode }) {
  const { isPending } = useShopNavigation();
  return (
    <div
      aria-busy={isPending}
      className={`transition-opacity duration-500 ease-[var(--ease-luxe)] ${isPending ? "opacity-45" : "opacity-100"}`}
    >
      {children}
    </div>
  );
}
