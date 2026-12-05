import { MapPin } from "lucide-react";
import { CONTACT } from "@/lib/site";

/**
 * A quiet, hand-drawn stand-in for an embedded map (no third-party iframe, no
 * cookies): fine street lines in gold on ivory, a pin and a link to Google Maps.
 */
export default function MapPlaceholder({ className = "" }: { className?: string }) {
  return (
    <a
      href={CONTACT.mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative block aspect-[4/3] overflow-hidden bg-ivory focus-visible:outline-offset-4 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full text-gold-ink">
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          {/* Minor lanes */}
          <g strokeWidth="0.6" opacity="0.28">
            <path d="M-10 62 C 90 70, 170 40, 410 58" />
            <path d="M-10 236 C 120 226, 260 262, 410 240" />
            <path d="M64 -10 C 70 90, 52 190, 74 310" />
            <path d="M332 -10 C 318 100, 344 200, 326 310" />
            <path d="M120 120 L 182 186 L 250 172" />
            <path d="M260 20 C 270 70, 240 100, 262 140" />
            <path d="M24 170 C 60 160, 96 178, 136 164" />
          </g>
          {/* Main roads */}
          <g strokeWidth="1.4" opacity="0.55">
            <path d="M-10 150 C 100 142, 220 160, 410 136" />
            <path d="M196 -10 C 186 90, 214 200, 200 310" />
          </g>
          {/* River */}
          <path d="M-10 286 C 80 262, 140 300, 230 276 S 360 262, 410 280" strokeWidth="6" opacity="0.12" />
        </g>
      </svg>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_0,transparent_30%,var(--color-ivory)_85%)]" />

      <div className="absolute left-1/2 top-[48%] flex -translate-x-1/2 -translate-y-full flex-col items-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-maroon text-cream transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:-translate-y-1">
          <MapPin aria-hidden strokeWidth={1.25} className="size-5" />
        </span>
        <span aria-hidden className="h-4 w-px bg-maroon" />
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-ivory via-ivory/90 to-transparent px-5 pb-5 pt-12 md:px-7 md:pb-6">
        <div>
          <p className="font-serif text-lg leading-tight">Laxmi Road, Pune</p>
          <p className="mt-1 text-xs text-muted">Shaniwar Peth, beside the old city</p>
        </div>
        <span className="eyebrow shrink-0 text-[0.58rem] text-charcoal">
          <span className="link-underline [--underline-color:var(--color-gold)]">Open in Maps</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </div>
    </a>
  );
}
