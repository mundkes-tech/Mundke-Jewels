import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/lib/actions/auth";
import { STATUS_LABEL } from "@/lib/account";
import type { OrderStatus } from "@/models/Order";

const NAV = [
  { key: "overview", label: "Overview", href: "/account" },
  { key: "orders", label: "Orders", href: "/account/orders" },
] as const;

/**
 * Static frame of every account page: eyebrow, serif title, the account tabs
 * and a sign-out button. Personal data streams into `children` (inside
 * Suspense on each page), so this part prerenders.
 */
export default function AccountFrame({
  active,
  eyebrow = "My Account",
  title,
  children,
}: {
  active: (typeof NAV)[number]["key"];
  eyebrow?: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container-luxe pb-28 pt-[calc(var(--header-h)+3.25rem)] md:pb-36 md:pt-[calc(var(--header-h)+4rem)]">
      <p className="eyebrow flex items-center gap-4 text-gold-ink">
        <span aria-hidden className="h-px w-8 bg-current opacity-70" />
        {eyebrow}
      </p>
      <h1 className="mt-6 text-[2.5rem] leading-[1.08] md:text-[3.25rem]">{title}</h1>

      <div className="mt-10 flex items-end justify-between gap-6 border-b border-line md:mt-12">
        <nav aria-label="Account sections" className="flex gap-8">
          {NAV.map((n) => {
            const current = n.key === active;
            return (
              <Link
                key={n.key}
                href={n.href}
                aria-current={current ? "page" : undefined}
                className={`eyebrow relative -mb-px flex min-h-12 items-center text-[0.62rem] tracking-[0.24em] transition-colors duration-500 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-[var(--ease-luxe)] ${
                  current ? "text-charcoal after:scale-x-100" : "text-muted after:scale-x-0 hover:text-charcoal hover:after:scale-x-100"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <form action={signOutAction}>
          <button type="submit" className="eyebrow flex min-h-12 items-center text-[0.6rem] text-muted transition-colors duration-500 hover:text-maroon">
            Sign out
          </button>
        </form>
      </div>

      <div className="mt-12 md:mt-16">{children}</div>
    </div>
  );
}

/** Small tracked status label with a hairline frame; gold once confirmed. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone =
    status === "cancelled"
      ? "border-line text-muted"
      : status === "pending"
        ? "border-line text-charcoal/70"
        : status === "delivered"
          ? "border-charcoal/30 text-charcoal"
          : "border-gold/50 text-gold-ink";
  return (
    <span className={`eyebrow inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-[0.52rem] tracking-[0.22em] ${tone}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

/** "12 Mar 2026", in India time, rendered on the server. */
export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));
}
