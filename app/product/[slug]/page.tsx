import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import JsonLd from "@/components/ui/JsonLd";
import FadeIn from "@/components/ui/FadeIn";
import ProductRow from "@/components/home/ProductRow";
import ProductAccordions from "@/components/product/ProductAccordions";
import ProductGallery from "@/components/product/ProductGallery";
import ProductPurchase from "@/components/product/ProductPurchase";
import ProductSkeleton, { PRODUCT_GRID } from "@/components/product/ProductSkeleton";
import TrustStrip from "@/components/product/TrustStrip";
import { OCCASION_OPTIONS } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { sizeLabelFor, whatsappHref } from "@/lib/product-info";
import { getCategoryName, getProductBySlug, getRelatedProducts } from "@/lib/products";
import { breadcrumbJsonLd, productDescription, productJsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/site";

// No generateStaticParams: products live in MongoDB, which the build never
// queries. Every product URL is served the prerendered skeleton (App Shell)
// instantly, then the product streams in from the (cached) database read.

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Piece not found", robots: { index: false, follow: true } };
  // The share image is the generated card in ./opengraph-image.tsx (photo, name, price).
  return pageMetadata({
    title: product.name,
    description: productDescription(product),
    path: `/product/${product.slug}`,
    image: { url: `/product/${product.slug}/opengraph-image`, alt: `${product.name} by Mundke Jewels`, width: 1200, height: 630 },
  });
}

/**
 * The skeleton is the shared App Shell for every product URL (instant
 * navigation); the product streams in inside Suspense. Unknown slugs get a
 * real 404 status from proxy.ts before rendering starts.
 */
export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView params={params} />
    </Suspense>
  );
}

async function ProductView({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const categoryName = getCategoryName(product.category);
  const price = formatPrice(product.price);
  const occasionSlug = OCCASION_OPTIONS.find((o) => o.occasion === product.occasion)?.value;

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: categoryName, path: `/shop?category=${product.category}` },
          { name: product.name },
        ])}
      />
      <div className="container-luxe pt-[calc(var(--header-h)+1.75rem)]">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: categoryName, href: `/shop?category=${product.category}` },
            { label: product.name },
          ]}
        />

        <div className={PRODUCT_GRID}>
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-col gap-8 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <FadeIn y={16}>
                <p className="eyebrow text-[0.62rem] text-gold-ink">
                  {categoryName}
                  <span className="mx-2 text-gold/60">·</span>
                  {product.occasion}
                </p>
                <h1 className="mt-4 text-[2.25rem] leading-[1.1] md:text-5xl md:leading-[1.08]">{product.name}</h1>
                <p className="mt-5 text-xl tracking-wide md:text-2xl">{price}</p>
                <p className="mt-1.5 text-xs tracking-wide text-muted">Inclusive of all taxes</p>
                <div className="hairline mt-7" />
                <p className="mt-7 leading-relaxed text-muted">{product.description}</p>
              </FadeIn>

              <FadeIn y={16} delay={0.08}>
                <ProductPurchase
                  productId={product.id}
                  productName={product.name}
                  sizes={product.sizes}
                  sizeLabel={sizeLabelFor(product)}
                  metalOptions={product.metalOptions}
                  whatsappHref={whatsappHref(product, price)}
                  stock={product.stock}
                />
              </FadeIn>

              <FadeIn y={16} delay={0.14}>
                <TrustStrip />
              </FadeIn>
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="details-title" className="container-luxe mt-24 md:mt-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-12">
          <FadeIn className="lg:col-span-4">
            <p className="eyebrow text-gold-ink">The Details</p>
            <h2 id="details-title" className="mt-5 text-3xl leading-tight md:text-[2.75rem]">
              Made to be <em className="text-maroon">treasured</em>
            </h2>
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-muted">
              Every piece is hallmarked, certified and finished by hand at our atelier on Laxmi Road.
            </p>
          </FadeIn>
          <FadeIn delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <ProductAccordions product={product} />
          </FadeIn>
        </div>
      </section>

      {related.length > 0 && (
        <ProductRow
          id="complete-the-look"
          eyebrow="Styled Together"
          title="Complete the look"
          products={related}
          viewAllHref={occasionSlug ? `/shop?occasion=${occasionSlug}` : "/shop"}
          className="mt-12 md:mt-16"
        />
      )}
    </>
  );
}
