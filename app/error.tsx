"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/Button";
import FadeIn from "@/components/ui/FadeIn";
import { CONTACT } from "@/lib/site";

/** Error boundary for every page below the root layout (the header and footer stay in place). */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : undefined;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-luxe flex min-h-[100svh] flex-col items-center justify-center pb-24 pt-[calc(var(--header-h)+4rem)] text-center">
      <FadeIn>
        <span aria-hidden className="mx-auto block h-px w-12 bg-gold" />
        <p className="eyebrow mt-8 text-gold-ink">A moment, please</p>
        <h1 className="mt-7 max-w-[18ch] text-[2.5rem] leading-[1.08] md:text-6xl">
          Something did not <em className="text-maroon">go as planned</em>
        </h1>
        <p className="mx-auto mt-7 max-w-[46ch] leading-relaxed text-muted">
          We could not show this page just now. Please try again; if it keeps happening, our concierge is happy to help on{" "}
          <a href={CONTACT.phoneHref} className="link-underline text-charcoal [--underline-color:var(--color-gold)]">
            {CONTACT.phone}
          </a>
          .
        </p>
      </FadeIn>
      <FadeIn delay={0.12} className="mt-12 flex flex-col items-center gap-5 sm:flex-row sm:gap-10">
        <button type="button" onClick={() => retry()} className={buttonClasses("primary", "dark")}>
          Try again
        </button>
        <Link href="/" className={buttonClasses("text", "dark")}>
          <span className="link-underline [--underline-color:var(--color-gold)]">Return home</span>
        </Link>
      </FadeIn>
      {digest && <p className="mt-12 text-xs tracking-wide text-muted/80">Reference: {digest}</p>}
    </section>
  );
}
