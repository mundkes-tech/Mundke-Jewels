import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { editorial } from "@/lib/images";

const PHOTO = editorial.instagram[0];

/**
 * The sign-in / create-account page: an editorial photograph on the left from
 * lg, the form on the right, with "Sign in" and "Create account" as two tabs
 * (real links, so each has its own URL and the callbackUrl carries across).
 */
export default function AuthShell({
  mode,
  title,
  intro,
  tabQuery = "",
  note,
  children,
}: {
  mode: "login" | "register";
  title: ReactNode;
  intro: string;
  /** "?callbackUrl=…" to keep on the other tab. */
  tabQuery?: string;
  /** A short line above the form, e.g. when signing in leads back to checkout. */
  note?: string;
  children: ReactNode;
}) {
  const tabs = [
    { mode: "login", label: "Sign in", href: `/login${tabQuery}` },
    { mode: "register", label: "Create account", href: `/register${tabQuery}` },
  ] as const;

  return (
    <section className="grid min-h-[calc(100svh-var(--header-h))] pt-[var(--header-h)] lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src={PHOTO.src}
          alt={PHOTO.alt}
          fill
          preload
          sizes="50vw"
          placeholder="blur"
          blurDataURL={PHOTO.blurDataURL}
          className="object-cover opacity-90"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute inset-x-12 bottom-14 text-cream xl:inset-x-16">
          <p className="eyebrow flex items-center gap-4 text-[0.6rem] text-gold-soft">
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            The private salon
          </p>
          <p className="mt-5 max-w-[22ch] font-serif text-[2rem] leading-[1.2]">
            Your orders, your sizes and every piece you have <em className="text-gold-soft">loved</em>.
          </p>
        </div>
      </div>

      <div className="flex items-start justify-center px-5 pb-24 pt-14 sm:px-10 md:pt-20 lg:items-center lg:py-20">
        <div className="w-full max-w-[26rem]">
          <p className="eyebrow flex items-center gap-4 text-gold-ink">
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            My Account
          </p>
          <h1 className="mt-6 text-[2.4rem] leading-[1.1] md:text-[2.9rem]">{title}</h1>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{intro}</p>

          <nav aria-label="Account" className="mt-10 flex gap-8 border-b border-line">
            {tabs.map((t) => {
              const active = t.mode === mode;
              return (
                <Link
                  key={t.mode}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`eyebrow relative -mb-px flex min-h-12 items-center text-[0.62rem] tracking-[0.24em] transition-colors duration-500 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-[var(--ease-luxe)] ${
                    active ? "text-charcoal after:scale-x-100" : "text-muted after:scale-x-0 hover:text-charcoal hover:after:scale-x-100"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>

          {note && (
            <p role="note" className="mt-8 border-l border-gold pl-4 text-sm leading-relaxed text-charcoal/80">
              {note}
            </p>
          )}

          <div className={note ? "mt-8" : "mt-10"}>{children}</div>
        </div>
      </div>
    </section>
  );
}
