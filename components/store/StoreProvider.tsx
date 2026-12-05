"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { MAX_QUANTITY, lineKey, shippingFor, type CartLine } from "@/lib/cart";
import type { CatalogItem } from "@/lib/types";
import { useIsClient } from "@/lib/use-is-client";
import { useToast } from "../ui/Toast";
import { dispatch, getState, useStoreState } from "./store";

/** A cart line joined with its live catalogue entry (price and name resolved at render time). */
export interface ResolvedLine extends CartLine {
  key: string;
  item: CatalogItem;
  lineTotal: number;
}

interface StoreContextValue {
  /**
   * False on the server, during hydration and until the catalogue has streamed
   * in: render counts and saved state only when true.
   */
  ready: boolean;
  /** Is a client signed in? null until known. Checkout needs an account; the bag doesn't. */
  signedIn: boolean | null;
  lines: ResolvedLine[];
  cartCount: number;
  subtotal: number;
  shipping: number;
  wishlist: CatalogItem[];
  wishlistIds: ReadonlySet<string>;
  /** Increments on every add, so the bag badge can replay its bounce. */
  bagPulse: number;
  getItem: (id: string) => CatalogItem | undefined;
  addToCart: (item: CatalogItem, options?: { size?: string; metal?: string }) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  toggleWishlist: (item: CatalogItem) => void;
  removeFromWishlist: (item: CatalogItem) => void;
  moveToBag: (item: CatalogItem) => void;
  miniCartOpen: boolean;
  openMiniCart: () => void;
  closeMiniCart: () => void;
  notify: ReturnType<typeof useToast>["show"];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = use(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

const EMPTY_CATALOG: CatalogItem[] = [];

/**
 * `catalog` is a promise from the root layout (MongoDB read at request time),
 * so the layout's static shell never waits for the database. If it rejects
 * (database unreachable) the store still works, it just cannot show names and
 * prices. `signedIn` is a promise too, for the same reason.
 */
export default function StoreProvider({
  catalog: catalogPromise,
  signedIn: signedInPromise,
  children,
}: {
  catalog: Promise<CatalogItem[]>;
  signedIn: Promise<boolean>;
  children: ReactNode;
}) {
  const state = useStoreState();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    signedInPromise.then(
      (value) => live && setSignedIn(value),
      () => live && setSignedIn(false),
    );
    return () => {
      live = false;
    };
  }, [signedInPromise]);
  const isClient = useIsClient();
  const [catalog, setCatalog] = useState<CatalogItem[] | null>(null);
  const ready = isClient && catalog !== null;

  useEffect(() => {
    let live = true;
    catalogPromise.then(
      (items) => live && setCatalog(items),
      (error: unknown) => {
        console.error("Catalogue unavailable", error);
        if (live) setCatalog(EMPTY_CATALOG);
      },
    );
    return () => {
      live = false;
    };
  }, [catalogPromise]);
  const toast = useToast();
  const notify = toast.show;
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [bagPulse, setBagPulse] = useState(0);

  const byId = useMemo(() => new Map((catalog ?? EMPTY_CATALOG).map((item) => [item.id, item])), [catalog]);
  const getItem = useCallback((id: string) => byId.get(id), [byId]);

  // Lines whose product has left the catalogue are simply not shown or counted.
  const lines = useMemo<ResolvedLine[]>(
    () =>
      state.cart.flatMap((line) => {
        const item = byId.get(line.productId);
        return item ? [{ ...line, key: lineKey(line), item, lineTotal: item.price * line.quantity }] : [];
      }),
    [state.cart, byId],
  );
  const wishlist = useMemo(
    () => state.wishlist.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])),
    [state.wishlist, byId],
  );
  const wishlistIds = useMemo(() => new Set(state.wishlist), [state.wishlist]);
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  const addToCart = useCallback(
    (item: CatalogItem, options: { size?: string; metal?: string } = {}) => {
      const line = { productId: item.id, slug: item.slug, ...options };
      const before = getState().cart.find((l) => lineKey(l) === lineKey(line))?.quantity ?? 0;
      dispatch({ type: "add", line });
      if (before >= MAX_QUANTITY) notify(`A maximum of ${MAX_QUANTITY} per piece`);
      setBagPulse((p) => p + 1);
      setMiniCartOpen(true);
    },
    [notify],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    dispatch({ type: "setQuantity", key, quantity });
  }, []);

  const removeLine = useCallback(
    (key: string) => {
      const cart = getState().cart;
      const index = cart.findIndex((l) => lineKey(l) === key);
      if (index === -1) return;
      const line = cart[index];
      dispatch({ type: "remove", key });
      notify("Removed from your bag", { label: "Undo", onClick: () => dispatch({ type: "restore", line, index }) });
    },
    [notify],
  );

  const toggleWishlist = useCallback(
    (item: CatalogItem) => {
      const saved = getState().wishlist.includes(item.id);
      dispatch({ type: "toggleWishlist", productId: item.id });
      notify(saved ? "Removed from your wishlist" : "Saved to your wishlist");
    },
    [notify],
  );

  const removeFromWishlist = useCallback(
    (item: CatalogItem) => {
      const index = getState().wishlist.indexOf(item.id);
      if (index === -1) return;
      dispatch({ type: "removeWishlist", productId: item.id });
      notify("Removed from your wishlist", {
        label: "Undo",
        onClick: () => dispatch({ type: "restoreWishlist", productId: item.id, index }),
      });
    },
    [notify],
  );

  /** Only for pieces without a size; sized pieces are sent to their page to choose one. */
  const moveToBag = useCallback(
    (item: CatalogItem) => {
      dispatch({ type: "removeWishlist", productId: item.id });
      addToCart(item, item.metalOptions?.length ? { metal: item.metalOptions[0] } : {});
    },
    [addToCart],
  );

  const openMiniCart = useCallback(() => setMiniCartOpen(true), []);
  const closeMiniCart = useCallback(() => setMiniCartOpen(false), []);

  const value = useMemo<StoreContextValue>(
    () => ({
      ready,
      signedIn,
      lines,
      cartCount,
      subtotal,
      shipping: shippingFor(subtotal),
      wishlist,
      wishlistIds,
      bagPulse,
      getItem,
      addToCart,
      setQuantity,
      removeLine,
      toggleWishlist,
      removeFromWishlist,
      moveToBag,
      miniCartOpen,
      openMiniCart,
      closeMiniCart,
      notify,
    }),
    [ready, signedIn, lines, cartCount, subtotal, wishlist, wishlistIds, bagPulse, getItem, addToCart, setQuantity, removeLine, toggleWishlist, removeFromWishlist, moveToBag, miniCartOpen, openMiniCart, closeMiniCart, notify],
  );

  return (
    <StoreContext value={value}>
      {children}
      {toast.node}
    </StoreContext>
  );
}
