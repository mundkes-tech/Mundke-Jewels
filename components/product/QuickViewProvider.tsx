"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { CatalogItem } from "@/lib/types";
import QuickView from "./QuickView";

const QuickViewContext = createContext<((product: CatalogItem) => void) | null>(null);

/** The "Quick view" bar on a ProductCard calls this to open the one shared modal below. */
export function useQuickView(): (product: CatalogItem) => void {
  const open = useContext(QuickViewContext);
  if (!open) throw new Error("useQuickView must be used within QuickViewProvider");
  return open;
}

/** Mounted once in the root layout: a single QuickView instance, opened by any card's "Quick view" bar. */
export default function QuickViewProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  return (
    <QuickViewContext.Provider value={setSelected}>
      {children}
      <QuickView product={selected} onClose={() => setSelected(null)} />
    </QuickViewContext.Provider>
  );
}
