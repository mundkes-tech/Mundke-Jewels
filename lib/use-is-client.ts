import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false during SSR and hydration, true afterwards. Safe gate for portals. */
export function useIsClient(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
