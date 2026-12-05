import { formatPrice } from "@/lib/format";

/**
 * A price set in Playfair (order totals). Playfair has no ₹ glyph, so the
 * browser would fall back to a mismatched font for it: the symbol is set in
 * Inter instead, slightly smaller, and the figures stay serif.
 */
export default function SerifPrice({ amount }: { amount: number }) {
  const text = formatPrice(amount);
  const at = text.indexOf("₹");
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="mr-[0.06em] font-sans text-[0.82em] font-normal">₹</span>
      {text.slice(at + 1)}
    </>
  );
}
