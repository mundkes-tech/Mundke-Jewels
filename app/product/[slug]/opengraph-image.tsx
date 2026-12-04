import { OG_SIZE, renderProductCard } from "@/lib/og";

export const alt = "A piece from Mundke Jewels";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Per-product share card (photo, name, price), rendered on request from MongoDB. */
export default async function ProductOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderProductCard(slug, size);
}
