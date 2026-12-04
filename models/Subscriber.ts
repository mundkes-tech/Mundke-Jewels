import { Schema, model, models, type Model } from "mongoose";

export interface SubscriberDoc {
  email: string;
  createdAt: Date;
}

const SubscriberSchema = new Schema<SubscriberDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const Subscriber: Model<SubscriberDoc> =
  (models.Subscriber as Model<SubscriberDoc>) ?? model<SubscriberDoc>("Subscriber", SubscriberSchema);
