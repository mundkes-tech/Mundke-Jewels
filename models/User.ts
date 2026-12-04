import { Schema, model, models, type Model } from "mongoose";

/**
 * A client account. `passwordHash` (bcrypt, cost 12) is excluded from every
 * query by default (`select: false`); only sign-in and password change ask for
 * it explicitly with `.select("+passwordHash")`, and it never leaves the server.
 */
export interface UserDoc {
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

export const User: Model<UserDoc> = (models.User as Model<UserDoc>) ?? model<UserDoc>("User", UserSchema);
