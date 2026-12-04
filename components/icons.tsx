import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/* ── Social (thin line marks) ─────────────────────────────────────────── */

export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...line} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...line} {...props}>
      <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4a21 21 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.1H8.6v3h2.7V21" />
    </svg>
  );
}

export function PinterestIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...line} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10.6 20.6 12.4 13m-.6 2.2c.5.7 1.3 1 2.2 1 2.4 0 3.9-2.2 3.9-4.8 0-2.8-2.3-4.8-5.3-4.8-3.4 0-5.4 2.4-5.4 5 0 1.2.5 2.3 1.4 2.8" />
    </svg>
  );
}

export function YoutubeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...line} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="m10.2 9.4 4.6 2.6-4.6 2.6z" />
    </svg>
  );
}

/* ── Payment badges (monochrome, refined) ─────────────────────────────── */

function Badge({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex h-7 min-w-11 items-center justify-center border border-cream/20 px-2 text-cream/70"
    >
      {children}
    </span>
  );
}

export function PaymentIcons() {
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Accepted payment methods">
      <li>
        <Badge label="Visa">
          <span className="font-serif text-[0.7rem] font-bold italic tracking-wider">VISA</span>
        </Badge>
      </li>
      <li>
        <Badge label="Mastercard">
          <svg viewBox="0 0 28 18" className="h-3.5" aria-hidden>
            <circle cx="10" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="18" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </Badge>
      </li>
      <li>
        <Badge label="American Express">
          <span className="text-[0.55rem] font-semibold tracking-[0.15em]">AMEX</span>
        </Badge>
      </li>
      <li>
        <Badge label="RuPay">
          <span className="text-[0.6rem] font-semibold italic tracking-wide">RuPay</span>
        </Badge>
      </li>
      <li>
        <Badge label="UPI">
          <span className="text-[0.6rem] font-semibold italic tracking-[0.12em]">UPI</span>
        </Badge>
      </li>
    </ul>
  );
}
