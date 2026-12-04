import { Monogram, renderImage } from "@/lib/og";

/** Gold "M" on maroon, in three sizes: /icon/32 (tabs), /icon/192 and /icon/512 (manifest). */
const SIZES = [32, 192, 512] as const;

export function generateImageMetadata() {
  return SIZES.map((s) => ({ id: String(s), size: { width: s, height: s }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const px = Number(await id) || 32;
  return renderImage(<Monogram size={px} />, { width: px, height: px });
}
