import { Schema, Types, model, models, type Model } from "mongoose";
import type { CategorySlug, Metal, Occasion } from "@/lib/types";

export interface ProductImageDoc {
  src: string;
  alt: string;
  blurDataURL?: string;
}

export interface ProductDoc {
  /** A stable string id ("mj-n-001"), so carts saved in localStorage survive a reseed. */
  _id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  /** Whole Indian rupees. */
  price: number;
  metal: Metal;
  occasion: Occasion;
  material: string;
  weight: string;
  purity: string;
  description: string;
  images: ProductImageDoc[];
  sizes?: string[];
  metalOptions?: string[];
  /** "New arrival". Not `isNew`: that name is reserved by Mongoose documents (it drives insert vs update). */
  isNewArrival: boolean;
  isBestseller: boolean;
  stock: number;
  /** Catalogue position: the "Featured" order and the tie-breaker for every sort. */
  rank: number;
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<ProductImageDoc>(
  {
    src: { type: String, required: true },
    alt: { type: String, required: true },
    blurDataURL: String,
  },
  { _id: false },
);

const ProductSchema = new Schema<ProductDoc>(
  {
    _id: { type: String, default: () => new Types.ObjectId().toHexString() },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ["necklaces", "earrings", "rings", "bangles"] },
    price: { type: Number, required: true, min: 0 },
    metal: { type: String, required: true, enum: ["Gold 22K", "Gold 18K", "Silver", "Platinum", "Diamond"] },
    occasion: { type: String, required: true, enum: ["Bridal", "Festive", "Daily Wear", "Gifting"] },
    material: { type: String, required: true },
    weight: { type: String, required: true },
    purity: { type: String, required: true },
    description: { type: String, required: true },
    images: {
      type: [ImageSchema],
      validate: { validator: (v: unknown[]) => v.length >= 2, message: "A product needs a primary and an alternate image." },
    },
    // `default: undefined` keeps the field absent (not []) for pieces without options.
    sizes: { type: [String], default: undefined },
    metalOptions: { type: [String], default: undefined },
    isNewArrival: { type: Boolean, default: false },
    isBestseller: { type: Boolean, default: false },
    stock: { type: Number, default: 10, min: 0 },
    rank: { type: Number, default: 0 },
  },
  { timestamps: true },
);

ProductSchema.index({ category: 1 });
ProductSchema.index({ metal: 1 });
ProductSchema.index({ occasion: 1 });
ProductSchema.index({ price: 1 });

// Reuse the compiled model across dev hot reloads.
export const Product: Model<ProductDoc> = (models.Product as Model<ProductDoc>) ?? model<ProductDoc>("Product", ProductSchema);
