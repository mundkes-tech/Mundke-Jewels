"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { primaryNav, secondaryNav } from "@/lib/navigation";
import { EASE_LUXE } from "@/lib/motion";
import type { Category } from "@/lib/types";
import { signOutAction } from "@/lib/actions/auth";
import AccountMenu, { ACCOUNT_LINKS, type NavAccount } from "./AccountMenu";
import { InstagramIcon, FacebookIcon, PinterestIcon } from "../ui/icons";
import { useStore } from "../store/StoreProvider";

interface NavbarProps {
  /** Rendered above the nav; slides away once the page scrolls. */
  announcement?: ReactNode;
  /** Shown with a featured image each in the "Collections" mega-menu. */
  categories: Category[];
  /** Transparent over a dark photo header (home hero, /shop). Supplied by NavbarShell (components/NavbarShell.tsx). */
  transparentOverHeader: boolean;
  /**
   * The signed-in client's first name, as a promise from the root layout (never
   * awaited there, so the static shell doesn't wait on cookies). Until it
   * resolves, and when signed out, the account icon simply links to /login.
   */
  account?: Promise<NavAccount | null>;
}

const SCROLL_THRESHOLD = 80;

export default function Navbar({ announcement, categories, transparentOverHeader, account: accountPromise }: NavbarProps) {
  const reduce = useReducedMotion();
  const { ready, cartCount, wishlist, bagPulse, openMiniCart } = useStore();
  const wishlistCount = wishlist.length;

  const [account, setAccount] = useState<NavAccount | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const menuId = useId();
  const searchId = useId();
  const megaId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const megaTimer = useRef<number | undefined>(undefined);

  const overlayOpen = menuOpen || searchOpen || megaOpen;
  const transparent = transparentOverHeader && !scrolled && !overlayOpen;

  useEffect(() => {
    let live = true;
    accountPromise?.then(
      (a) => live && setAccount(a),
      () => live && setAccount(null),
    );
    return () => {
      live = false;
    };
  }, [accountPromise]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMegaOpen(false);
  }, []);

  useEffect(() => () => window.clearTimeout(megaTimer.current), []);

  // Escape closes overlays (focus goes back to their button); lock page scroll while the
  // mobile menu is open, and keep Tab inside it: its close button (the hamburger) + the panel.
  useEffect(() => {
    if (!menuOpen && !searchOpen && !megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" && menuOpen && menuPanelRef.current && menuButtonRef.current) {
        const items = [
          menuButtonRef.current,
          ...menuPanelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled])"),
        ].filter((el) => el.getClientRects().length > 0);
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === -1 || i === items.length - 1 ? 0 : i + 1;
        e.preventDefault();
        items[next]?.focus();
        return;
      }
      if (e.key !== "Escape") return;
      if (menuOpen) menuButtonRef.current?.focus();
      if (megaOpen) megaButtonRef.current?.focus();
      if (searchOpen) searchButtonRef.current?.focus();
      closeAll();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    if (menuOpen) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen, searchOpen, megaOpen, closeAll]);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  // Move focus into the mobile menu (the panel itself, so phones don't pop the keyboard).
  useEffect(() => {
    if (menuOpen) menuPanelRef.current?.focus({ preventScroll: true });
  }, [menuOpen]);

  // Hover intent for the mega-menu (mouse only; touch and keyboard use the button).
  const openMegaSoon = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => {
      setSearchOpen(false);
      setMegaOpen(true);
    }, 90);
  };
  const closeMegaSoon = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMegaOpen(false), 180);
  };

  const iconBtn =
    "relative grid size-11 place-items-center transition-colors duration-500 hover:text-gold focus-visible:text-gold";
  const iconSize = "size-[19px]";
  const navLink = "eyebrow flex min-h-11 items-center text-[0.66rem] tracking-[0.2em]";
  const underline = "link-underline [--underline-color:var(--color-gold)]";
  const accent = transparent ? "bg-gold-soft" : "bg-gold";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[var(--ease-luxe)] ${
        scrolled && !menuOpen ? "-translate-y-[var(--announce-h)]" : "translate-y-0"
      }`}
    >
      {announcement}

      <div
        className={`relative border-b transition-[background-color,border-color,color,backdrop-filter] duration-700 ease-[var(--ease-luxe)] ${
          transparent
            ? "border-transparent bg-transparent text-cream"
            : `border-gold/30 text-charcoal backdrop-blur-md ${overlayOpen ? "bg-cream" : "bg-cream/[0.96]"}`
        }`}
      >
        {/* Soft legibility scrim, only while floating over the hero */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[150%] bg-gradient-to-b from-ink/50 via-ink/15 to-transparent transition-opacity duration-700 ${
            transparent ? "opacity-100" : "opacity-0"
          }`}
        />

        <nav aria-label="Primary" className="container-luxe grid h-[var(--nav-h)] grid-cols-[1fr_auto_1fr] items-center">
          {/* Left: hamburger below lg, three quiet links from lg */}
          <div className="flex items-center">
            <button
              ref={menuButtonRef}
              type="button"
              className={`${iconBtn} -ml-3 lg:hidden`}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((o) => !o);
              }}
            >
              {menuOpen ? <X aria-hidden strokeWidth={1} className={iconSize} /> : <Menu aria-hidden strokeWidth={1} className={iconSize} />}
            </button>

            <ul className="hidden items-center gap-10 lg:flex xl:gap-12">
              <li
                onPointerEnter={openMegaSoon}
                onPointerLeave={closeMegaSoon}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMegaOpen(false);
                }}
              >
                <button
                  ref={megaButtonRef}
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls={megaId}
                  onClick={() => {
                    setSearchOpen(false);
                    setMegaOpen((o) => !o);
                  }}
                  className={`${navLink} gap-1.5`}
                >
                  <span className={underline}>Collections</span>
                  <ChevronDown
                    aria-hidden
                    strokeWidth={1}
                    className={`size-3 text-gold transition-transform duration-500 ${megaOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Mega-menu: in the DOM right after its button, so Tab walks into it naturally */}
                <AnimatePresence>
                  {megaOpen && (
                    <motion.div
                      id={megaId}
                      key="mega"
                      initial={{ opacity: 0, y: reduce ? 0 : -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduce ? 0 : -6 }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
                      className="absolute inset-x-0 top-full border-b border-gold/30 bg-cream text-charcoal"
                    >
                      <div className="container-luxe grid grid-cols-12 gap-10 py-10 xl:py-12">
                        <div className="col-span-3 flex flex-col">
                          <p className="eyebrow flex items-center gap-3 text-gold-ink">
                            <span aria-hidden className="h-px w-6 bg-current" />
                            Collections
                          </p>
                          <p className="mt-5 font-serif text-[1.85rem] leading-[1.15]">
                            Crafted for every <em className="text-maroon">chapter</em>
                          </p>
                          <p className="mt-4 max-w-[28ch] text-sm leading-relaxed text-muted">
                            Hallmarked gold, certified stones and the hand of the karigar, in four collections.
                          </p>
                          <Link
                            href="/shop"
                            onNavigate={closeAll}
                            className="eyebrow mt-auto flex min-h-11 items-center self-start pt-6 text-[0.62rem]"
                          >
                            <span className={underline}>Shop the full collection</span>
                          </Link>
                        </div>
                        <ul className="col-span-9 grid grid-cols-4 gap-6 xl:gap-8">
                          {categories.map((c, i) => (
                            <motion.li
                              key={c.slug}
                              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.05 + i * 0.05, ease: EASE_LUXE }}
                            >
                              <Link href={`/shop?category=${c.slug}`} onNavigate={closeAll} className="group block">
                                <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                                  <Image
                                    src={c.image.src}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1536px) 300px, 18vw"
                                    placeholder={c.image.blurDataURL ? "blur" : "empty"}
                                    blurDataURL={c.image.blurDataURL}
                                    className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-luxe)] group-hover:scale-[1.05]"
                                  />
                                </div>
                                <p className="mt-4 font-serif text-lg leading-none">
                                  <span className={underline}>{c.name}</span>
                                </p>
                                <p className="mt-2 text-xs tracking-wide text-muted">{c.tagline}</p>
                              </Link>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onNavigate={closeAll} className={navLink}>
                    <span className={underline}>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Centre: wordmark, gold hairline, founding year. Padding-left balances the trailing letter-spacing. */}
          <Link
            href="/"
            onNavigate={closeAll}
            aria-label="Mundke Jewels, home"
            className={`flex min-h-[50px] origin-center flex-col items-center justify-center px-3 text-center transition-transform duration-[400ms] ease-[var(--ease-luxe)] ${
              scrolled ? "scale-[0.88]" : "scale-100"
            }`}
          >
            <span className="whitespace-nowrap pl-[0.26em] font-serif text-[1.08rem] leading-none tracking-[0.26em] sm:text-[1.3rem] lg:pl-[0.32em] lg:text-[1.6rem] lg:tracking-[0.32em]">
              MUNDKE JEWELS
            </span>
            <span aria-hidden className={`mt-2 h-px w-10 transition-colors duration-700 ${accent}`} />
            <span
              aria-hidden
              className={`eyebrow mt-1.5 pl-[0.42em] text-[0.48rem] leading-none tracking-[0.42em] transition-colors duration-700 sm:text-[0.5rem] ${
                transparent ? "text-gold-soft" : "text-gold-ink"
              }`}
            >
              Est. 1987
            </span>
          </Link>

          {/* Right: utilities (only the bag below lg) */}
          <div className="-mr-3 flex items-center justify-end gap-0.5 lg:gap-1">
            <button
              ref={searchButtonRef}
              type="button"
              className={`${iconBtn} hidden lg:grid`}
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-controls={searchId}
              onClick={() => {
                setMegaOpen(false);
                setSearchOpen((o) => !o);
              }}
            >
              <Search aria-hidden strokeWidth={1} className={iconSize} />
            </button>
            <AccountMenu account={account} iconBtn={iconBtn} iconSize={iconSize} onNavigate={closeAll} />
            <Link
              href="/wishlist"
              onNavigate={closeAll}
              className={`${iconBtn} hidden lg:grid`}
              aria-label={ready && wishlistCount > 0 ? `Wishlist, ${wishlistCount} saved` : "Wishlist"}
            >
              <Heart aria-hidden strokeWidth={1} className={iconSize} />
              <CountBadge count={ready ? wishlistCount : 0} />
            </Link>
            <button
              type="button"
              onClick={() => {
                closeAll();
                openMiniCart();
              }}
              className={iconBtn}
              aria-label={ready && cartCount > 0 ? `Shopping bag, ${cartCount} items` : "Shopping bag"}
            >
              <ShoppingBag aria-hidden strokeWidth={1} className={iconSize} />
              <CountBadge count={ready ? cartCount : 0} pulse={bagPulse} />
            </button>
          </div>
        </nav>

        {/* Search panel (desktop; the mobile menu has its own field) */}
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              id={searchId}
              key="search"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.6, ease: EASE_LUXE }}
              className="overflow-hidden border-t border-line bg-cream text-charcoal"
            >
              <SearchForm
                inputRef={searchInputRef}
                id={`${searchId}-q`}
                onSubmit={() => setSearchOpen(false)}
                className="container-luxe py-8"
                large
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile slide-in menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="scrim"
              aria-hidden
              className="absolute inset-x-0 top-full h-[100dvh] bg-ink/40 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.5 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              key="panel"
              ref={menuPanelRef}
              tabIndex={-1}
              id={menuId}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="absolute left-0 top-full flex h-[calc(100dvh-100%)] w-[88%] max-w-sm flex-col overflow-y-auto overscroll-contain border-r border-line bg-cream text-charcoal outline-none lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: reduce ? 0 : 0.7, ease: EASE_LUXE }}
            >
              <SearchForm id={`${menuId}-q`} onSubmit={closeAll} className="mx-7 mt-6 border-b border-line pb-3" />

              <p className="eyebrow mt-9 px-7 text-[0.6rem] text-gold-ink">Collections</p>
              <ul className="mt-2 flex flex-col px-7">
                {[
                  ...categories.map((c) => ({ label: c.name, href: `/shop?category=${c.slug}` })),
                  ...primaryNav,
                  { label: "Shop All", href: "/shop" },
                ].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: reduce ? 0 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.15 + i * 0.05, ease: EASE_LUXE }}
                    className={`border-b border-line ${i === categories.length ? "mt-6" : ""}`}
                  >
                    <Link
                      href={item.href}
                      onNavigate={closeAll}
                      className="flex items-center justify-between py-4 font-serif text-[1.55rem] leading-none"
                    >
                      {item.label}
                      <span aria-hidden className="h-px w-5 bg-gold" />
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <ul className="mt-8 flex flex-col px-7">
                {secondaryNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onNavigate={closeAll} className="eyebrow flex min-h-11 items-center text-[0.62rem] text-charcoal/80">
                      <span className={underline}>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-5 px-7 pb-10 pt-10">
                {account ? (
                  <div>
                    <p className="eyebrow text-[0.58rem] text-gold-ink">Signed in as {account.firstName}</p>
                    <div className="mt-2 flex flex-wrap gap-x-8">
                      {ACCOUNT_LINKS.map((l) => (
                        <Link key={l.href} href={l.href} onNavigate={closeAll} className="eyebrow flex min-h-11 items-center text-[0.62rem]">
                          <span className={underline}>{l.label}</span>
                        </Link>
                      ))}
                      <form action={signOutAction} onSubmit={closeAll}>
                        <button type="submit" className="eyebrow flex min-h-11 items-center text-[0.62rem] text-muted">
                          <span className={underline}>Sign out</span>
                        </button>
                      </form>
                    </div>
                  </div>
                ) : null}
                <div className="flex gap-8">
                  {!account && (
                    <Link href="/login" onNavigate={closeAll} className="eyebrow flex min-h-11 items-center text-[0.62rem]">
                      <span className={underline}>Sign in</span>
                    </Link>
                  )}
                  <Link href="/wishlist" onNavigate={closeAll} className="eyebrow flex min-h-11 items-center text-[0.62rem]">
                    <span className={underline}>Wishlist{ready && wishlistCount > 0 ? ` (${wishlistCount})` : ""}</span>
                  </Link>
                </div>
                <div className="hairline" />
                <div className="-ml-3 flex items-center gap-1 text-charcoal/70">
                  {[
                    { label: "Instagram", href: "https://www.instagram.com/", Icon: InstagramIcon },
                    { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
                    { label: "Pinterest", href: "https://www.pinterest.com/", Icon: PinterestIcon },
                  ].map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-11 place-items-center hover:text-gold"
                    >
                      <Icon className="size-5" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function SearchForm({
  id,
  inputRef,
  onSubmit,
  className = "",
  large = false,
}: {
  id: string;
  inputRef?: React.Ref<HTMLInputElement>;
  onSubmit: () => void;
  className?: string;
  large?: boolean;
}) {
  return (
    <Form action="/shop" onSubmit={onSubmit} className={`flex items-center gap-4 ${className}`}>
      <Search aria-hidden strokeWidth={1} className="size-5 shrink-0 text-gold-ink" />
      <label htmlFor={id} className="sr-only">
        Search the collection
      </label>
      <input
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        placeholder={large ? "Search necklaces, solitaires, bridal sets…" : "Search the collection"}
        className={`min-h-11 w-full bg-transparent font-serif placeholder:text-muted/60 focus:outline-none ${
          large ? "text-xl md:text-3xl" : "text-lg"
        }`}
      />
      {large && (
        <button type="submit" className="eyebrow min-h-11 shrink-0 text-[0.62rem]">
          <span className="link-underline [--underline-color:var(--color-gold)]">Search</span>
        </button>
      )}
    </Form>
  );
}

/** Gold count badge: hidden at zero and before hydration; bounces whenever `pulse` changes. */
function CountBadge({ count, pulse = 0 }: { count: number; pulse?: number }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key="badge"
          aria-hidden
          initial={{ scale: reduce ? 1 : 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: reduce ? 1 : 0.4, opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUXE }}
          className="absolute right-0.5 top-1"
        >
          {/* Remounted on every pulse, which replays the bounce */}
          <motion.span
            key={pulse}
            initial={{ scale: 1 }}
            animate={{ scale: reduce || pulse === 0 ? 1 : [1, 1.4, 0.92, 1] }}
            transition={{ duration: 0.6, ease: EASE_LUXE }}
            className="grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.55rem] font-medium leading-none text-cream tabular-nums"
          >
            {count}
          </motion.span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}
