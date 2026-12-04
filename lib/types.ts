export type CategorySlug = "necklaces" | "earrings" | "rings" | "bangles";

export type Metal = "Gold 22K" | "Gold 18K" | "Silver" | "Platinum" | "Diamond";

export type Occasion = "Bridal" | "Festive" | "Daily Wear" | "Gifting";

export interface ProductImage {
  src: string;
  alt: string;
  /** Tiny base64 preview used as the next/image blur placeholder. */
  blurDataURL?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  /** Price in whole Indian rupees. Format with formatPrice(). */
  price: number;
  /** Primary metal / jewellery type, used for filtering. */
  metal: Metal;
  occasion: Occasion;
  /** Full material description, e.g. "18K rose gold with diamonds". */
  material: string;
  /** Gross weight, e.g. "14.2 g". */
  weight: string;
  /** Purity / grade, e.g. "22K (916) BIS Hallmarked". */
  purity: string;
  description: string;
  /** Exactly two images: primary, then the hover/alternate view. */
  images: [ProductImage, ProductImage];
  isNew: boolean;
  isBestseller: boolean;
  /** Selectable sizes (Indian ring sizes, bangle sizes) when relevant. */
  sizes?: string[];
  /** Metal colour choices when the piece is made in more than one. */
  metalOptions?: string[];
  /** Units in stock (from MongoDB; checkout re-checks it fresh). Absent in seed data. */
  stock?: number;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: ProductImage;
}

/**
 * The slice of a product the client store needs to draw cart lines and
 * wishlist cards (prices and names are always looked up from here at render
 * time, never stored in localStorage).
 */
export type CatalogItem = Pick<
  Product,
  "id" | "slug" | "name" | "category" | "price" | "metal" | "images" | "isNew" | "isBestseller" | "sizes" | "metalOptions"
>;
