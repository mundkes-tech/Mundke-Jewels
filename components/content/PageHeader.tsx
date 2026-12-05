import type { ReactNode } from "react";
import FadeIn from "../ui/FadeIn";

/** Editorial page opening for text-led pages (clears the fixed header). */
export default function PageHeader({
  eyebrow,
  title,
  intro,
  children,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`container-luxe pb-12 pt-[calc(var(--header-h)+3.5rem)] md:pb-16 md:pt-[calc(var(--header-h)+5rem)] ${className}`}>
      <FadeIn>
        <p className="eyebrow flex items-center gap-4 text-gold-ink">
          <span aria-hidden className="h-px w-8 bg-current opacity-70" />
          {eyebrow}
        </p>
      </FadeIn>
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
        <FadeIn delay={0.08} className="lg:col-span-7">
          <h1 className="text-[2.75rem] leading-[1.05] md:text-6xl lg:text-[4.25rem]">{title}</h1>
        </FadeIn>
        {intro && (
          <FadeIn delay={0.16} className="lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p className="text-[0.95rem] leading-relaxed text-muted md:text-base">{intro}</p>
          </FadeIn>
        )}
      </div>
      {children}
    </header>
  );
}
