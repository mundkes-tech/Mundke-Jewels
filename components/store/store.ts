import { useSyncExternalStore } from "react";
import {
  EMPTY_STATE,
  STORAGE_KEYS,
  parseCart,
  parseWishlist,
  storeReducer,
  type StoreAction,
  type StoreState,
} from "@/lib/cart";

/**
 * Cart + wishlist live in one tiny external store: a pure reducer (lib/cart.ts)
 * whose state is mirrored to localStorage. React reads it through
 * useSyncExternalStore, so the server and the hydration pass both see the empty
 * state (no mismatch) and the saved bag appears right after mount. Changes made
 * in another tab arrive through the `storage` event.
 */

let state: StoreState = EMPTY_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function readJSON(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStorage(): StoreState {
  return { cart: parseCart(readJSON(STORAGE_KEYS.cart)), wishlist: parseWishlist(readJSON(STORAGE_KEYS.wishlist)) };
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = readStorage();
}

function persist(prev: StoreState, next: StoreState) {
  try {
    if (prev.cart !== next.cart) window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(next.cart));
    if (prev.wishlist !== next.wishlist) window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(next.wishlist));
  } catch {
    // Private mode / quota: the session still works in memory.
  }
}

const emit = () => listeners.forEach((l) => l());

function onStorage(e: StorageEvent) {
  if (e.key !== null && e.key !== STORAGE_KEYS.cart && e.key !== STORAGE_KEYS.wishlist) return;
  state = readStorage();
  emit();
}

export function dispatch(action: StoreAction): StoreState {
  ensureLoaded();
  const next = storeReducer(state, action);
  if (next !== state) {
    persist(state, next);
    state = next;
    emit();
  }
  return state;
}

export function getState(): StoreState {
  ensureLoaded();
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

const getServerSnapshot = () => EMPTY_STATE;

export function useStoreState(): StoreState {
  return useSyncExternalStore(subscribe, getState, getServerSnapshot);
}
