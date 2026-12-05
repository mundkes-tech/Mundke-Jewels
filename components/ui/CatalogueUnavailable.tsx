import Link from "next/link";

/**
 * Shown in place of a product section when the catalogue can't be read (a
 * database outage): calm, on-brand, and the rest of the page stays as it was.
 */
export default function CatalogueUnavailable({ className = "" }: { className?: string }) {
  return (
    <div role="status" className={`mx-auto flex max-w-md flex-col items-center py-12 text-center md:py-16 ${className}`}>
      <p className="eyebrow text-[0.6rem] text-gold-ink">A moment, please</p>
      <p className="mt-5 font-serif text-[1.5rem] leading-snug md:text-[1.75rem]">
        Our pieces are being <em className="text-maroon">brought out</em>
      </p>
      <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
        The collection could not be shown just now. Please refresh in a moment, or ask our concierge.
      </p>
      <Link
        href="/contact"
        className="eyebrow link-underline mt-8 inline-flex min-h-11 items-center text-[0.62rem] text-charcoal [--underline-color:var(--color-gold)]"
      >
        Contact the concierge
      </Link>
    </div>
  );
}
