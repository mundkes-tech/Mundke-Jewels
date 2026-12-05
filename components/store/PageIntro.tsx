import type { ReactNode } from "react";
import FadeIn from "../ui/FadeIn";

/** Static, prerendered heading shared by /cart and /wishlist. */
export default function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <FadeIn y={16} className="border-b border-line pb-8 md:pb-10">
      <p className="eyebrow flex items-center gap-4 text-gold-ink">
        <span aria-hidden className="h-px w-8 bg-current opacity-70" />
        {eyebrow}
      </p>
      <h1 className="mt-5 text-[2.5rem] leading-[1.05] md:text-[3.5rem]">{title}</h1>
      {children}
    </FadeIn>
  );
}
