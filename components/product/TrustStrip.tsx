import { Gem, RefreshCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react";

const items: { label: string; Icon: LucideIcon }[] = [
  { label: "BIS Hallmarked", Icon: ShieldCheck },
  { label: "Certified", Icon: Gem },
  { label: "Lifetime Exchange", Icon: RefreshCcw },
  { label: "Insured Shipping", Icon: Truck },
];

/** Thin row of reassurance marks under the purchase buttons. */
export default function TrustStrip() {
  return (
    <ul className="grid grid-cols-2 gap-px border-y border-line bg-line sm:grid-cols-4">
      {items.map(({ label, Icon }) => (
        <li key={label} className="flex items-center justify-center gap-2.5 bg-cream px-2 py-4 sm:flex-col sm:gap-2">
          <Icon aria-hidden strokeWidth={1} className="size-5 shrink-0 text-gold-ink" />
          <span className="eyebrow text-center text-[0.52rem] leading-snug tracking-[0.18em] text-charcoal/75">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
