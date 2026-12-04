"use server";

import { Subscriber } from "@/models/Subscriber";
import { dbConnect } from "../db";

export type NewsletterState = { status: "idle" } | { status: "subscribed" } | { status: "error"; message: string };

// Deliberately simple: one @, a dot in the domain, no spaces. The browser's type="email" check runs first.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Footer sign-up. Saves the address to `subscribers`; an address that is
 * already there is ignored silently (the visitor sees the same thank-you, and
 * nobody can probe which addresses are subscribed).
 */
export async function subscribeToNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const raw = formData.get("email");
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  try {
    await dbConnect();
    await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  } catch (error) {
    // A race between two identical sign-ups can still raise a duplicate key error: that is a success too.
    if ((error as { code?: number }).code !== 11000) {
      console.error("[newsletter] subscribe failed:", error instanceof Error ? error.message : error);
      return { status: "error", message: "We couldn't add you just now. Please try again in a moment." };
    }
  }
  return { status: "subscribed" };
}
