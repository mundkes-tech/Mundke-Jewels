import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";

/*
 * Shared renderer for generated share images and icons (next/og). Fonts are
 * the brand's own Playfair Display and Inter as WOFF files in assets/fonts
 * (next/og reads TTF, OTF and WOFF, not WOFF2).
 */

export const OG_SIZE = { width: 1200, height: 630 };

/** Brand hexes from app/globals.css (next/og cannot read CSS variables). */
export const C = {
  cream: "#FAF7F2",
  ivory: "#F3EEE5",
  maroon: "#5A1A2B",
  gold: "#B8924A",
  goldSoft: "#D4B77F",
  charcoal: "#1F1B1A",
  muted: "#6F6661",
  line: "#E8E1D6",
} as const;

const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

// Read once, when the module loads (top-level await, as in the Next docs), so
// the font I/O happens before prerendering and the brand images stay static.
const FONTS = await Promise.all([
  fontFile("playfair-display-latin-400-normal.woff"),
  fontFile("playfair-display-latin-400-italic.woff"),
  fontFile("inter-latin-500-normal.woff"),
  fontFile("inter-latin-ext-500-normal.woff"),
]).then(([playfair, playfairItalic, inter, interExt]) => [
  { name: "Playfair", data: playfair, style: "normal" as const, weight: 400 as const },
  { name: "Playfair", data: playfairItalic, style: "italic" as const, weight: 400 as const },
  { name: "Inter", data: inter, style: "normal" as const, weight: 500 as const },
  // latin-ext carries the rupee sign (₹), missing from the latin subset.
  { name: "InterExt", data: interExt, style: "normal" as const, weight: 500 as const },
]);

export function renderImage(node: ReactElement, size: { width: number; height: number }) {
  return new ImageResponse(node, { ...size, fonts: FONTS });
}

/** Wordmark, gold hairline and "EST. 1987": the navbar lockup, drawn large. */
export function Lockup({ scale = 1 }: { scale?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          fontFamily: "Playfair",
          fontSize: 64 * scale,
          letterSpacing: `${0.32 * 64 * scale}px`,
          paddingLeft: 0.32 * 64 * scale,
          color: C.charcoal,
          lineHeight: 1,
        }}
      >
        MUNDKE JEWELS
      </div>
      <div style={{ width: 96 * scale, height: 2, background: C.gold, marginTop: 30 * scale }} />
      <div
        style={{
          fontFamily: "Inter",
          fontSize: 15 * scale,
          letterSpacing: `${0.4 * 15 * scale}px`,
          paddingLeft: 0.4 * 15 * scale,
          color: C.gold,
          marginTop: 22 * scale,
        }}
      >
        EST. 1987 · PUNE
      </div>
    </div>
  );
}

/** The site-wide share card: cream, a fine gold frame, the lockup and an italic line. */
export function BrandCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: C.cream,
        padding: 28,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${C.gold}88`,
        }}
      >
        <Lockup />
        <div style={{ fontFamily: "Playfair", fontStyle: "italic", fontSize: 34, color: C.maroon, marginTop: 56 }}>
          Gold that remembers every generation
        </div>
        <div style={{ fontFamily: "Inter", fontSize: 16, color: C.muted, marginTop: 18, letterSpacing: "0.5px" }}>
          BIS hallmarked gold · IGI certified diamonds · Bridal & heirloom
        </div>
      </div>
    </div>
  );
}

/** The "M" monogram: gold Playfair on maroon, with a hairline inner frame at larger sizes. */
export function Monogram({ size }: { size: number }) {
  const framed = size >= 120;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: C.maroon,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: framed ? size * 0.82 : size,
          height: framed ? size * 0.82 : size,
          border: framed ? `${Math.max(1, Math.round(size / 180))}px solid ${C.goldSoft}66` : "none",
        }}
      >
        <div
          style={{
            fontFamily: "Playfair",
            fontSize: size * 0.72,
            color: C.goldSoft,
            lineHeight: 1,
            marginTop: -size * 0.06,
          }}
        >
          M
        </div>
      </div>
    </div>
  );
}

/** Fetches a product photo as a data URL for next/og (JPEG, cropped on Unsplash's CDN); null on failure. */
export async function photoDataUrl(src: string, width: number, height: number): Promise<string | null> {
  const url = src.startsWith("https://images.unsplash.com/") ? `${src}?fm=jpg&fit=crop&crop=entropy&w=${width}&h=${height}&q=80` : src;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "image/jpeg";
    const bytes = Buffer.from(await res.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Product share card: the photograph left, name, price and wordmark on cream right. */
export function ProductCard({
  name,
  price,
  detail,
  photo,
}: {
  name: string;
  price: string;
  detail: string;
  photo: string | null;
}) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.cream }}>
      <div style={{ width: 540, height: "100%", display: "flex", background: C.ivory }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={photo} width={540} height={630} style={{ objectFit: "cover" }} />
        )}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 64px 56px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 36, height: 1, background: C.gold }} />
          <div style={{ fontFamily: "Inter", fontSize: 14, letterSpacing: "4px", color: C.gold }}>{detail.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Playfair", fontSize: name.length > 22 ? 56 : 64, lineHeight: 1.08, color: C.charcoal }}>{name}</div>
          <div style={{ fontFamily: "Inter, InterExt", fontSize: 28, color: C.maroon, marginTop: 28, letterSpacing: "1px" }}>{price}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderTop: `1px solid ${C.line}`, paddingTop: 26 }}>
          <div style={{ fontFamily: "Playfair", fontSize: 22, letterSpacing: "7px", color: C.charcoal }}>MUNDKE JEWELS</div>
          <div style={{ fontFamily: "Inter", fontSize: 12, letterSpacing: "4px", color: C.muted, marginTop: 10 }}>EST. 1987 · PUNE</div>
        </div>
      </div>
    </div>
  );
}

export async function renderProductCard(slug: string, size: { width: number; height: number }) {
  // Imported lazily so icon and brand-card routes never load the data layer.
  const { getProductBySlug, getCategoryName } = await import("./products");
  const { formatPrice } = await import("./format");
  const product = await getProductBySlug(slug);
  if (!product) return renderImage(<BrandCard />, size);
  const photo = product.images[0] ? await photoDataUrl(product.images[0].src, 540, 630) : null;
  return renderImage(
    <ProductCard
      name={product.name}
      price={formatPrice(product.price)}
      detail={`${getCategoryName(product.category)} · ${product.metal}`}
      photo={photo}
    />,
    size,
  );
}
