import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Variant = "primary" | "outline" | "text";
type Tone = "dark" | "light";

interface BaseProps {
  variant?: Variant;
  /** "light" for use on dark imagery / dark sections. */
  tone?: Tone;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = BaseProps & { href: string } & Omit<ComponentProps<typeof Link>, "className" | "children" | "href">;
type ButtonAsButton = BaseProps & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 eyebrow transition-[color,background-color,border-color] duration-700 ease-[var(--ease-luxe)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, Record<Tone, string>> = {
  primary: {
    dark: "h-14 px-9 bg-maroon text-cream hover:bg-maroon-deep",
    light: "h-14 px-9 bg-cream text-charcoal hover:bg-gold hover:text-cream",
  },
  outline: {
    dark: "h-14 px-9 border border-charcoal/80 text-charcoal hover:bg-charcoal hover:text-cream",
    light: "h-14 px-9 border border-cream/70 text-cream hover:bg-cream hover:text-charcoal",
  },
  text: {
    dark: "h-auto min-h-11 px-0 text-charcoal",
    light: "h-auto min-h-11 px-0 text-cream",
  },
};

export function buttonClasses(variant: Variant = "primary", tone: Tone = "dark", className = "") {
  return [base, variants[variant][tone], className].filter(Boolean).join(" ");
}

export default function Button({ variant = "primary", tone = "dark", className, children, ...rest }: ButtonProps) {
  const classes = buttonClasses(variant, tone, className);

  const content =
    variant === "text" ? (
      <>
        <span className="link-underline [--underline-color:var(--color-gold)]">{children}</span>
        <ArrowRight
          aria-hidden
          strokeWidth={1}
          className="size-4 text-gold transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/btn:translate-x-1"
        />
      </>
    ) : (
      children
    );

  if (typeof rest.href === "string") {
    const linkProps = rest as Omit<ButtonAsLink, keyof BaseProps>;
    return (
      <Link {...linkProps} className={classes}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<ButtonAsButton, keyof BaseProps>;
  return (
    <button type={type} {...buttonProps} className={classes}>
      {content}
    </button>
  );
}
