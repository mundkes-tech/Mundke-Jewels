import type { ImageLoaderProps } from "next/image";

/**
 * Unsplash runs its own resizing CDN (imgix), so we ask it directly for the
 * exact width, quality and best format instead of proxying through the Next
 * optimiser. Any other source is served as-is.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    return url.href;
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
