import type { ReactNode } from "react";
import FadeIn from "../FadeIn";
import PageHeader from "./PageHeader";
import SampleNote from "./SampleNote";

export interface PolicySection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * Shipping, privacy and terms: a quiet two-column reading layout with a sticky
 * contents list on desktop. Section bodies use the `.prose-luxe` styles.
 */
export default function PolicyPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  updated: string;
  sections: PolicySection[];
}) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} intro={intro} />
      <div className="container-luxe border-t border-line pb-24 pt-12 md:pb-32 md:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-12">
          <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-[calc(var(--nav-h)+2.5rem)]">
              <p className="eyebrow text-[0.58rem] text-gold">On this page</p>
              <ol className="mt-6 flex flex-col gap-3.5 border-l border-line pl-5">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="link-underline text-sm text-muted transition-colors duration-500 hover:text-charcoal">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <div className="lg:col-span-8 lg:col-start-5">
            <p className="text-xs tracking-wide text-muted">Last updated {updated}</p>
            {sections.map((s) => (
              <FadeIn as="section" key={s.id} y={16} className="scroll-mt-[calc(var(--nav-h)+2rem)] border-b border-line py-10 first:pt-8 md:py-12">
                <h2 id={s.id} className="scroll-mt-[calc(var(--nav-h)+2rem)] text-[1.75rem] leading-tight md:text-[2.1rem]">
                  {s.title}
                </h2>
                <div className="prose-luxe mt-5">{s.body}</div>
              </FadeIn>
            ))}
            <SampleNote className="mt-12" />
          </div>
        </div>
      </div>
    </>
  );
}
