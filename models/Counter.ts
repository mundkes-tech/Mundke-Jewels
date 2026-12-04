import { Schema, model, models, type Model } from "mongoose";

/** Atomic sequences, e.g. `orders-2026` → 1, 2, 3 … for MJ-2026-0001 style order numbers. */
export interface CounterDoc {
  _id: string;
  seq: number;
}

const CounterSchema = new Schema<CounterDoc>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter: Model<CounterDoc> = (models.Counter as Model<CounterDoc>) ?? model<CounterDoc>("Counter", CounterSchema);

/** Next order number for the current year: MJ-2026-0001, MJ-2026-0002, … */
export async function nextOrderNumber(now = new Date()): Promise<string> {
  const year = now.getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `orders-${year}` },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  ).lean();
  return `MJ-${year}-${String(counter!.seq).padStart(4, "0")}`;
}
