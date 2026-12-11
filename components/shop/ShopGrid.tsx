"use client";

import type { ReactNode } from "react";
import { useShopCols } from "@/lib/use-shop-cols";
import AnimatedGrid from "./AnimatedGrid";
import { SHOP_GRID_BY_COLS } from "./grid";

interface ShopGridProps {
  items: { id: string; node: ReactNode; full?: boolean }[];
  resetKey?: string;
}

/** Reads the saved column preference (FilterBar's layout switcher) and sizes the grid accordingly. */
export default function ShopGrid({ items, resetKey }: ShopGridProps) {
  const [cols] = useShopCols();
  return <AnimatedGrid items={items} className={SHOP_GRID_BY_COLS[cols]} resetKey={resetKey} columns={cols} />;
}
