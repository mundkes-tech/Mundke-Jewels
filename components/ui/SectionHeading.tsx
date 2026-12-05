import type { ReactNode } from "react";
import FadeIn from "./FadeIn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  /** Optional element shown opposite the title on wide screens (e.g. a "View all" link). */
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  action,
  as: Heading = "h2",
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";
  const light = tone === "light";

  return (
    <FadeIn
      className={[
        "flex flex-col gap-8",
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      ].join(" ")}
    >
      <div className={centered ? "flex max-w-2xl flex-col items-center" : "max-w-2xl"}>
        {eyebrow && (
          <p className={`eyebrow mb-5 flex items-center gap-4 ${light ? "text-gold-soft" : "text-gold-ink"}`}>
            <span aria-hidden className="h-px w-8 bg-current opacity-70" />
            {eyebrow}
            {centered && <span aria-hidden className="h-px w-8 bg-current opacity-70" />}
          </p>
        )}
        <Heading
          className={`text-[2.25rem] leading-[1.1] md:text-5xl md:leading-[1.08] lg:text-[3.5rem] ${
            light ? "text-cream" : "text-charcoal"
          }`}
        >
          {title}
        </Heading>
        {description && (
          <p className={`mt-6 max-w-xl text-[0.95rem] leading-relaxed ${light ? "text-cream/70" : "text-muted"}`}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </FadeIn>
  );
}
