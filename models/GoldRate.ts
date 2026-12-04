import { Schema, model, models, type Model } from "mongoose";

/**
 * The last good spot gold rate, one document (`_id: "latest"`). It is the
 * shared cache for lib/gold.ts: every server instance (and dev and production)
 * reads it first and only calls the paid-per-request API when it is stale.
 */
export interface GoldRateDoc {
  _id: string;
  /** INR per gram of 24K (fine) gold, unrounded. */
  inrPerGram24k: number;
  provider: string;
  /** When the provider says the price was quoted. */
  quotedAt: Date;
  /** When we fetched it. */
  fetchedAt: Date;
  /** Last API attempt (success or failure), to space out retries after errors. */
  lastAttemptAt?: Date;
  lastError?: string;
}

const GoldRateSchema = new Schema<GoldRateDoc>(
  {
    _id: { type: String, required: true },
    inrPerGram24k: { type: Number, required: true, min: 0 },
    provider: { type: String, required: true },
    quotedAt: { type: Date, required: true },
    fetchedAt: { type: Date, required: true },
    lastAttemptAt: Date,
    lastError: String,
  },
  { versionKey: false, collection: "goldrates" },
);

export const GoldRate: Model<GoldRateDoc> = (models.GoldRate as Model<GoldRateDoc>) ?? model<GoldRateDoc>("GoldRate", GoldRateSchema);
