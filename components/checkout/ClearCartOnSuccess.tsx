"use client";

import { useEffect } from "react";
import { dispatch, getState } from "../store/store";

const CLEARED_KEY = "mundke.checkout.cleared.v1";

/**
 * Empties the bag once a payment is confirmed. Rendered only for paid
 * sessions; remembers which sessions it has cleared for, so revisiting the
 * thank-you page later never wipes a new bag.
 */
export default function ClearCartOnSuccess({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    try {
      const cleared: unknown = JSON.parse(window.localStorage.getItem(CLEARED_KEY) ?? "[]");
      const list = Array.isArray(cleared) ? cleared.filter((id): id is string => typeof id === "string") : [];
      if (list.includes(sessionId)) return;
      window.localStorage.setItem(CLEARED_KEY, JSON.stringify([sessionId, ...list].slice(0, 20)));
    } catch {
      // Storage unavailable: still clear the in-memory bag.
    }
    dispatch({ type: "replace", state: { ...getState(), cart: [] } });
  }, [sessionId]);

  return null;
}
