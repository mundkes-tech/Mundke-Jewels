"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { Enquiry } from "@/models/Enquiry";
import { dbConnect } from "../db";
import {
  HONEYPOT_FIELD,
  contactSchema,
  customDesignSchema,
  type EnquiryFormState,
} from "../enquiry";
import { notifyOwnerOfEnquiry } from "../notify";
import { clientIp, rateLimit } from "../rate-limit";

/*
 * Contact and custom-design enquiries. Each submission:
 *  1. honeypot filled → pretend success, save nothing (bots learn nothing);
 *  2. zod validation, with friendly per-field errors and the values echoed back;
 *  3. rate limit per IP and form, 5 per 10 minutes (in memory; see lib/rate-limit.ts);
 *  4. saved as an Enquiry (status "new"), then the owner notification hook runs.
 */

const LIMIT = 5;
const WINDOW_MS = 10 * 60_000;

type Kind = "contact" | "custom-design";

const FIELDS: Record<Kind, string[]> = {
  contact: ["name", "email", "phone", "message"],
  "custom-design": ["name", "email", "phone", "pieceType", "metal", "budgetRange", "occasion", "neededBy", "referenceLink", "message"],
};

function readValues(kind: Kind, formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of FIELDS[kind]) {
    const v = formData.get(field);
    values[field] = typeof v === "string" ? v.slice(0, 2500) : "";
  }
  return values;
}

function failure(message: string, values: Record<string, string>, fieldErrors: Partial<Record<string, string>> = {}): EnquiryFormState {
  return { status: "error", message, fieldErrors, values, attempt: Date.now() };
}

async function handle(kind: Kind, formData: FormData): Promise<EnquiryFormState> {
  const values = readValues(kind, formData);

  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    console.info(`[enquiry] ${kind}: honeypot filled, discarded`);
    return { status: "success", firstName: values.name.trim().split(/\s+/)[0] || "" };
  }

  const schema = kind === "contact" ? contactSchema : customDesignSchema;
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(z.flattenError(parsed.error).fieldErrors).map(([field, messages]) => [field, (messages as string[] | undefined)?.[0]]),
    );
    return failure("A few details need your attention.", values, fieldErrors);
  }

  // Only well-formed submissions count, so a visitor fixing typos is never locked out.
  const ip = clientIp(await headers());
  const limit = rateLimit(`${kind}:${ip}`, LIMIT, WINDOW_MS);
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return failure(`You have sent several messages in a short time. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}, or call us on +91 20 2445 0000.`, values);
  }

  const data = parsed.data;
  try {
    await dbConnect();
    const doc = await Enquiry.create({
      type: kind,
      ...data,
      ...("neededBy" in data && data.neededBy ? { neededBy: new Date(`${data.neededBy}T00:00:00Z`) } : {}),
    });

    try {
      const { name, email, phone, message, ...details } = data as Record<string, string | undefined>;
      await notifyOwnerOfEnquiry({ id: String(doc._id), type: kind, name: name!, email: email!, phone, message: message!, details });
    } catch (error) {
      console.error("[enquiry] owner notification failed:", error instanceof Error ? error.message : error);
    }
  } catch (error) {
    console.error(`[enquiry] ${kind}: could not save:`, error instanceof Error ? error.message : error);
    return failure("We couldn't send your message just now. Please try again in a moment, or call us on +91 20 2445 0000.", values);
  }

  return { status: "success", firstName: data.name.split(/\s+/)[0] };
}

export async function submitContactEnquiry(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  return handle("contact", formData);
}

export async function submitCustomDesignEnquiry(_prev: EnquiryFormState, formData: FormData): Promise<EnquiryFormState> {
  return handle("custom-design", formData);
}
