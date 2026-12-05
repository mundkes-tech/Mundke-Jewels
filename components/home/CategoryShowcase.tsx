import type { Category } from "@/lib/types";
import CategoryTile from "./CategoryTile";
import FadeIn from "../ui/FadeIn";
import SectionHeading from "../ui/SectionHeading";

/** Four tall tiles; on desktop the 2nd and 4th drop lower for an editorial rhythm. */
export default function CategoryShowcase({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="categories-title" className="container-luxe pb-28 md:pb-40">
      <SectionHeading
        eyebrow="Shop by Category"
        title={<span id="categories-title">Find your heirloom</span>}
        align="center"
        className="mb-14 md:mb-20"
      />

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
        {categories.map((category, i) => (
          <FadeIn
            as="li"
            key={category.slug}
            delay={i * 0.12}
            className={i % 2 === 1 ? "mt-10 lg:mt-20" : ""}
          >
            <CategoryTile category={category} index={i} />
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}
