"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import Navbar from "./Navbar";

type ShellProps = Omit<ComponentProps<typeof Navbar>, "isHome">;

/*
 * The navbar only needs the URL to know whether it sits over the home hero.
 * On routes with runtime params (/product/[slug]: slugs live in MongoDB, so
 * none are known at build time) usePathname() is request data and must sit
 * inside <Suspense>. The fallback is the solid navbar, which is exactly what
 * every non-home page shows, so the swap is invisible. On "/" the path is known
 * while prerendering, so the transparent hero navbar is in the static HTML.
 */
export default function NavbarShell(props: ShellProps) {
  return (
    <Suspense fallback={<Navbar {...props} isHome={false} />}>
      <RouteAwareNavbar {...props} />
    </Suspense>
  );
}

function RouteAwareNavbar(props: ShellProps) {
  return <Navbar {...props} isHome={usePathname() === "/"} />;
}
