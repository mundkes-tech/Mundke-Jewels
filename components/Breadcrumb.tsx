import Link from "next/link";

export interface Crumb {
  label: string;
  href?: string;
}

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] uppercase tracking-[0.2em] text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-3">
              {item.href && !last ? (
                <Link href={item.href} className="link-underline inline-flex min-h-11 items-center transition-colors hover:text-charcoal md:inline-block md:min-h-0 md:py-2">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="py-2 text-charcoal/80">
                  {item.label}
                </span>
              )}
              {!last && (
                <span aria-hidden className="text-gold">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
