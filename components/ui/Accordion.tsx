import { Plus } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Native <details> accordion (no JS). Items that share a `group` name open one
 * at a time. The open/close height animation is the `.accordion` rule in globals.css.
 */
export default function AccordionItem({
  title,
  children,
  group,
  defaultOpen,
  id,
  titleClassName = "font-serif text-xl",
}: {
  title: ReactNode;
  children: ReactNode;
  group?: string;
  defaultOpen?: boolean;
  id?: string;
  titleClassName?: string;
}) {
  return (
    <details id={id} name={group} open={defaultOpen} className="accordion group scroll-mt-[calc(var(--nav-h)+2rem)] border-b border-line">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
        <span className={titleClassName}>{title}</span>
        <Plus
          aria-hidden
          strokeWidth={1}
          className="size-5 shrink-0 text-gold-ink transition-transform duration-500 ease-[var(--ease-luxe)] group-open:rotate-45"
        />
      </summary>
      <div className="pb-8 pr-2 md:pr-10">{children}</div>
    </details>
  );
}
