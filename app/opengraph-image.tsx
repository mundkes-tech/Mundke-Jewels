import { BrandCard, OG_SIZE, renderImage } from "@/lib/og";

export const alt = "Mundke Jewels: fine jewellery handcrafted in Pune since 1987";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderImage(<BrandCard />, size);
}
