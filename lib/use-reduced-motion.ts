import { useSyncExternalStore } from "react";

/*
 * Hydration-safe "prefers reduced motion", used instead of framer-motion's
 * useReducedMotion. Framer's hook reads the media query on the client's very
 * first render while the server assumes "no preference", so anything derived
 * from it (initial transforms, durations) differed between the server HTML and
 * hydration. useSyncExternalStore renders the server snapshot (false) during
 * hydration, then the real preference straight after, and follows changes to
 * the OS setting live. (MotionConfig reducedMotion="user" still stops
 * transform animations, so a reduced-motion visitor never sees movement.)
 */

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
