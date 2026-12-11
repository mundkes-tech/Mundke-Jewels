"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import Navbar from "./Navbar";

type ShellProps = Omit<ComponentProps<typeof Navbar>, "transparentOverHeader">;

/** Routes with a full-bleed dark photo directly under the navbar (home hero, the /shop collection header). */
const FLOATS_OVER_HEADER = ["/", "/shop"];

/*
 * The navbar only needs the URL to know whether it sits over a dark photo
 * header. On routes with runtime params (/product/[slug]: slugs live in
 * MongoDB, so none are known at build time) usePathname() is request data and
 * must sit inside <Suspense>. The fallback is the solid navbar, which is
 * exactly what every other page shows, so the swap is invisible. On "/" and
 * "/shop" the path is known while prerendering, so the transparent navbar is
 * in the static HTML.
 */
export default function NavbarShell(props: ShellProps) {
  return (
    <Suspense fallback={<Navbar {...props} transparentOverHeader={false} />}>
      <RouteAwareNavbar {...props} />
    </Suspense>
  );
}

function RouteAwareNavbar(props: ShellProps) {
  return <Navbar {...props} transparentOverHeader={FLOATS_OVER_HEADER.includes(usePathname())} />;
}
