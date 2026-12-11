"use client";

import { useSyncExternalStore } from "react";

/**
 * The /shop layout switcher (2 / 3 / 4 columns from lg), remembered in
 * localStorage rather than the URL: it is a display preference, not a filter,
 * so it never touches the shareable `/shop?...` links. A live external store
 * (not a one-shot read) so every card on the page re-renders together the
 * moment it changes.
 */

export type ShopCols = 2 | 3 | 4;

const KEY = "mundke.shop.cols.v1";
const DEFAULT: ShopCols = 3;

let current: ShopCols = DEFAULT;
let hydrated = false;
const listeners = new Set<() => void>();

function readStored(): ShopCols {
  try {
    const raw = window.localStorage.getItem(KEY);
    const n = raw ? Number(raw) : DEFAULT;
    return n === 2 || n === 3 || n === 4 ? n : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function getSnapshot(): ShopCols {
  if (!hydrated) {
    current = readStored();
    hydrated = true;
  }
  return current;
}

const getServerSnapshot = (): ShopCols => DEFAULT;

export function useShopCols(): [ShopCols, (cols: ShopCols) => void] {
  const cols = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCols = (next: ShopCols) => {
    current = next;
    hydrated = true;
    try {
      window.localStorage.setItem(KEY, String(next));
    } catch {
      // storage unavailable (private browsing etc.): the choice just won't persist
    }
    listeners.forEach((l) => l());
  };

  return [cols, setCols];
}
