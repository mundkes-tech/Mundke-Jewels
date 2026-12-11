import type { Product } from "./types";

/** Certification line shown in Product Details. */
export function certificationFor(product: Product): string {
  if (product.metal === "Silver") return "925 sterling hallmark, certificate of authenticity";
  const diamonds = /IGI/.test(product.purity);
  if (product.metal === "Platinum") return "PT950 platinum hallmark, IGI diamond certificate";
  return diamonds ? "BIS HUID hallmark, IGI diamond certificate" : "BIS HUID hallmark";
}

/** Label for the size selector, by category. */
export function sizeLabelFor(product: Pick<Product, "category">): string {
  return product.category === "rings" ? "Ring size (Indian)" : product.category === "bangles" ? "Bangle size" : "Size";
}

/** Care advice tailored to the metal. */
export function careGuideFor(product: Product): string[] {
  const common = [
    "Put your jewellery on last, after perfume, lotion and hairspray, and take it off first.",
    "Store each piece separately in its Mundke pouch so harder stones cannot scratch softer metals.",
  ];
  switch (product.metal) {
    case "Silver":
      return [
        ...common,
        "Wipe with the enclosed anti-tarnish cloth after wearing; keep away from humidity.",
        "Avoid chlorinated water and household cleaners.",
      ];
    case "Diamond":
    case "Platinum":
      return [
        ...common,
        "Diamonds attract oils: soak in lukewarm water with mild soap and brush gently with a soft brush.",
        "Bring the piece to any Mundke boutique once a year for a complimentary prong check and polish.",
      ];
    default:
      return [
        ...common,
        "Clean with a soft, dry cloth. For a deeper clean, use lukewarm water and a drop of mild soap.",
        "22K gold is soft by nature; avoid wearing it while exercising or doing heavy work.",
      ];
  }
}

const WHATSAPP_NUMBER = "912024450000";

export function whatsappHref(product: Pick<Product, "name">, priceLabel: string): string {
  const text = `Hello Mundke Jewels, I would like to know more about the ${product.name} (${priceLabel}).`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
