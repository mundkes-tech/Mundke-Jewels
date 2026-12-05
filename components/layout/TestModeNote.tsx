/*
 * Demo-store notice, shown in the footer and on /checkout.
 * To remove it everywhere: set SHOW_TEST_MODE_NOTE to false (or delete this
 * file and its two usages in components/layout/Footer.tsx and components/checkout/CheckoutView.tsx).
 */
const SHOW_TEST_MODE_NOTE = true;

export default function TestModeNote({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  if (!SHOW_TEST_MODE_NOTE) return null;
  const colours = tone === "dark" ? "text-cream/55 [&_strong]:text-cream/70" : "text-muted [&_strong]:text-charcoal/80";
  return (
    <p className={`flex items-baseline gap-3 text-[0.7rem] leading-relaxed tracking-[0.06em] ${colours} ${className}`}>
      <span aria-hidden className="h-px w-5 shrink-0 translate-y-[-0.25em] bg-gold/70" />
      <span>
        Demo store: payments run in Stripe test mode. Use card{" "}
        <strong className="whitespace-nowrap font-normal tabular-nums tracking-[0.12em]">4242 4242 4242 4242</strong>.
      </span>
    </p>
  );
}
