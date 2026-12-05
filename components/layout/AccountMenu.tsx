"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { signOutAction } from "@/lib/actions/auth";
import { EASE_LUXE } from "@/lib/motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export interface NavAccount {
  firstName: string;
}

export const ACCOUNT_LINKS = [
  { label: "My Account", href: "/account" },
  { label: "My Orders", href: "/account/orders" },
] as const;

/**
 * Desktop account control. Signed out: the person icon links to /login.
 * Signed in: icon + first name opens a small panel (My Account, My Orders,
 * Sign out). Closes on outside click, Escape (focus returns to the button)
 * and navigation.
 */
export default function AccountMenu({
  account,
  iconBtn,
  iconSize,
  onNavigate,
}: {
  account: NavAccount | null;
  iconBtn: string;
  iconSize: string;
  onNavigate: () => void;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Pages stay mounted after navigation: never come back to an open panel.
  useLayoutEffect(() => () => setOpen(false), []);

  if (!account) {
    return (
      <Link href="/login" onNavigate={onNavigate} className={`${iconBtn} hidden lg:grid`} aria-label="Sign in">
        <User aria-hidden strokeWidth={1} className={iconSize} />
      </Link>
    );
  }

  const close = () => {
    setOpen(false);
    onNavigate();
  };

  return (
    <div
      ref={rootRef}
      className="relative hidden lg:block"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Account menu for ${account.firstName}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-2 px-2.5 transition-colors duration-500 hover:text-gold focus-visible:text-gold"
      >
        <User aria-hidden strokeWidth={1} className={iconSize} />
        <span className="eyebrow max-w-[9rem] truncate text-[0.6rem] tracking-[0.2em]">{account.firstName}</span>
        <ChevronDown
          aria-hidden
          strokeWidth={1}
          className={`size-3 text-gold transition-transform duration-500 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -4 }}
            transition={{ duration: reduce ? 0 : 0.4, ease: EASE_LUXE }}
            className="absolute right-0 top-[calc(100%+0.9rem)] z-50 w-60 border border-line bg-cream text-charcoal"
          >
            <p className="border-b border-line px-6 pb-4 pt-5">
              <span className="eyebrow block text-[0.55rem] text-gold-ink">Welcome back</span>
              <span className="mt-2 block truncate font-serif text-lg">{account.firstName}</span>
            </p>
            <ul className="py-2">
              {ACCOUNT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onNavigate={close} className="flex min-h-11 items-center px-6 text-sm transition-colors duration-300 hover:bg-ivory">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="mt-1 border-t border-line pt-1">
                <form action={signOutAction}>
                  <button type="submit" className="flex min-h-11 w-full items-center px-6 text-left text-sm text-muted transition-colors duration-300 hover:bg-ivory hover:text-maroon">
                    Sign out
                  </button>
                </form>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
