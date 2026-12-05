import type { Metadata } from "next";
import BrandStatement from "@/components/home/BrandStatement";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import EditorialBanner from "@/components/home/EditorialBanner";
import Hero from "@/components/home/Hero";
import InstagramGallery from "@/components/home/InstagramGallery";
import ProductRow from "@/components/home/ProductRow";
import Testimonials from "@/components/home/Testimonials";
import WhyMundke from "@/components/home/WhyMundke";
import JsonLd from "@/components/ui/JsonLd";
import { editorial } from "@/lib/images";
import { getBestsellers, getCategories, getNewArrivals } from "@/lib/products";
import { organizationJsonLd } from "@/lib/seo";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

const HOME_TITLE = `${SITE_NAME} | ${SITE_TAGLINE}`;
const homeBase = pageMetadata({ title: SITE_TAGLINE, description: SITE_DESCRIPTION, path: "/" });

export const metadata: Metadata = {
  ...homeBase,
  title: { absolute: HOME_TITLE },
  openGraph: { ...homeBase.openGraph, title: HOME_TITLE },
  twitter: { ...homeBase.twitter, title: HOME_TITLE },
};

export default async function HomePage() {
  const categories = await getCategories();
  // Not awaited: the rows' headings prerender and the cards stream in from MongoDB.
  const newArrivals = getNewArrivals(4);
  const bestsellers = getBestsellers(4);

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <Hero />
      <BrandStatement />
      <CategoryShowcase categories={categories} />
      <ProductRow
        id="new-arrivals"
        eyebrow="Just Arrived"
        title="New Arrivals"
        description="Fresh from the atelier: pieces cast, set and polished this season."
        products={newArrivals}
        viewAllHref="/shop?sort=new"
        className="border-t border-line"
      />
      <EditorialBanner image={editorial.bridal} />
      <ProductRow
        id="bestsellers"
        eyebrow="Most Loved"
        title="Bestsellers"
        description="The pieces our clients return for, and the ones they gift most."
        products={bestsellers}
        viewAllHref="/shop"
      />
      <WhyMundke />
      <Testimonials />
      <InstagramGallery images={editorial.instagram} />
    </>
  );
}
