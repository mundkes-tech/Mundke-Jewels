import { Schema, model, models, type Model } from "mongoose";

export const ENQUIRY_TYPES = ["contact", "custom-design"] as const;
export const ENQUIRY_STATUSES = ["new", "replied"] as const;

export interface EnquiryDoc {
  type: (typeof ENQUIRY_TYPES)[number];
  name: string;
  email: string;
  phone?: string;
  message: string;
  /** Optional link to a Pinterest board, photo or reference (no uploads: Vercel has no disk). */
  referenceLink?: string;
  // Custom design only
  pieceType?: string;
  metal?: string;
  budgetRange?: string;
  occasion?: string;
  neededBy?: Date;
  status: (typeof ENQUIRY_STATUSES)[number];
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<EnquiryDoc>(
  {
    type: { type: String, enum: ENQUIRY_TYPES, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 24 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    referenceLink: { type: String, trim: true, maxlength: 500 },
    pieceType: String,
    metal: String,
    budgetRange: String,
    occasion: String,
    neededBy: Date,
    status: { type: String, enum: ENQUIRY_STATUSES, default: "new", index: true },
  },
  { timestamps: true },
);

EnquirySchema.index({ createdAt: -1 });

export const Enquiry: Model<EnquiryDoc> = (models.Enquiry as Model<EnquiryDoc>) ?? model<EnquiryDoc>("Enquiry", EnquirySchema);
