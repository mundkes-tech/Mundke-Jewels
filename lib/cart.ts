/**
 * Cart and wishlist model: plain module, safe to import from server and client.
 *
 * Only identifiers are stored (product id, slug, size, metal, quantity), never
 * prices or names, so a price change in the catalogue is reflected immediately.
 * Money is whole rupees everywhere; convert with toPaise() only at the payment edge.
 */

export interface CartLine {
  productId: string;
  slug: string;
  size?: string;
  metal?: string;
  quantity: number;
}

export interface StoreState {
  cart: CartLine[];
  /** Product ids, most recently saved first. */
  wishlist: string[];
}

/** Versioned so a future shape change can migrate or discard old data cleanly. */
export const STORAGE_KEYS = { cart: "mundke.cart.v1", wishlist: "mundke.wishlist.v1" } as const;

export const MAX_QUANTITY = 5;
export const FREE_SHIPPING_THRESHOLD = 10_000;
export const SHIPPING_FEE = 499;

export const EMPTY_STATE: StoreState = { cart: [], wishlist: [] };

/** One line per product + size + metal combination. */
export function lineKey(line: Pick<CartLine, "productId" | "size" | "metal">): string {
  return [line.productId, line.size ?? "", line.metal ?? ""].join("|");
}

/** Whole rupees → paise (Stripe's smallest INR unit). The one place this conversion happens. */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function shippingFor(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export type StoreAction =
  | { type: "add"; line: Omit<CartLine, "quantity">; quantity?: number }
  | { type: "setQuantity"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "restore"; line: CartLine; index: number }
  | { type: "toggleWishlist"; productId: string }
  | { type: "removeWishlist"; productId: string }
  | { type: "restoreWishlist"; productId: string; index: number }
  | { type: "replace"; state: StoreState };

const clampQty = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(n)));

/** Pure reducer: returns the same object when nothing changed. */
export function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case "add": {
      const key = lineKey(action.line);
      const existing = state.cart.find((l) => lineKey(l) === key);
      const qty = action.quantity ?? 1;
      if (existing) {
        const quantity = clampQty(existing.quantity + qty);
        if (quantity === existing.quantity) return state;
        return { ...state, cart: state.cart.map((l) => (l === existing ? { ...l, quantity } : l)) };
      }
      return { ...state, cart: [...state.cart, { ...action.line, quantity: clampQty(qty) }] };
    }
    case "setQuantity": {
      const quantity = clampQty(action.quantity);
      let changed = false;
      const cart = state.cart.map((l) => {
        if (lineKey(l) !== action.key || l.quantity === quantity) return l;
        changed = true;
        return { ...l, quantity };
      });
      return changed ? { ...state, cart } : state;
    }
    case "remove": {
      const cart = state.cart.filter((l) => lineKey(l) !== action.key);
      return cart.length === state.cart.length ? state : { ...state, cart };
    }
    case "restore": {
      if (state.cart.some((l) => lineKey(l) === lineKey(action.line))) return state;
      const cart = [...state.cart];
      cart.splice(Math.min(action.index, cart.length), 0, action.line);
      return { ...state, cart };
    }
    case "toggleWishlist": {
      const saved = state.wishlist.includes(action.productId);
      return {
        ...state,
        wishlist: saved ? state.wishlist.filter((id) => id !== action.productId) : [action.productId, ...state.wishlist],
      };
    }
    case "removeWishlist": {
      if (!state.wishlist.includes(action.productId)) return state;
      return { ...state, wishlist: state.wishlist.filter((id) => id !== action.productId) };
    }
    case "restoreWishlist": {
      if (state.wishlist.includes(action.productId)) return state;
      const wishlist = [...state.wishlist];
      wishlist.splice(Math.min(action.index, wishlist.length), 0, action.productId);
      return { ...state, wishlist };
    }
    case "replace":
      return action.state;
  }
}

/** Validates untrusted localStorage data, dropping anything malformed. */
export function parseCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const lines: CartLine[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { productId, slug, size, metal, quantity } = item as Record<string, unknown>;
    if (typeof productId !== "string" || typeof slug !== "string" || typeof quantity !== "number" || !Number.isFinite(quantity)) continue;
    const line: CartLine = { productId, slug, quantity: clampQty(quantity) };
    if (typeof size === "string") line.size = size;
    if (typeof metal === "string") line.metal = metal;
    const key = lineKey(line);
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(line);
  }
  return lines;
}

export function parseWishlist(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === "string"))];
}
