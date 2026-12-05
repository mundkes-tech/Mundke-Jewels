import type { ReactNode } from "react";

/**
 * Soft fade-and-rise on every route change. A template re-mounts on each
 * navigation, so the CSS animation (.route-enter in globals.css) replays; being
 * CSS, it also runs on the first load before any JavaScript has arrived.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="route-enter">{children}</div>;
}
