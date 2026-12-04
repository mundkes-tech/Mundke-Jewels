import { z } from "zod";

/*
 * Enquiry forms: option lists (shared by the client forms) and the zod schemas
 * the server actions validate with. Plain module, safe on both sides.
 */

export const PIECE_TYPES = ["Necklace", "Earrings", "Ring", "Bangle or bracelet", "Bridal set", "Something else"] as const;
export const DESIGN_METALS = ["Gold 22K", "Gold 18K", "Platinum", "Silver", "Not sure yet"] as const;
export const BUDGET_RANGES = [
  "Under ₹50,000",
  "₹50,000 – ₹1,00,000",
  "₹1,00,000 – ₹3,00,000",
  "₹3,00,000 – ₹5,00,000",
  "Above ₹5,00,000",
] as const;
export const DESIGN_OCCASIONS = ["Bridal", "Engagement", "Anniversary", "Festive", "A gift", "Everyday"] as const;

/** Name of the hidden honeypot input. Humans never see it; bots fill it in. */
export const HONEYPOT_FIELD = "website";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((v) => (v ? v : undefined));

const base = {
  name: z.string().trim().min(2, "Please tell us your name.").max(80, "Please keep your name under 80 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "That email address is too long.")
    .pipe(z.email({ error: "Please enter a valid email address." })),
  phone: optionalText(24, "Please check your phone number.").refine(
    (v) => v === undefined || /^\+?[\d\s()-]{7,20}$/.test(v),
    "Please enter a valid phone number, e.g. +91 98200 12345.",
  ),
};

export const contactSchema = z.object({
  ...base,
  message: z
    .string()
    .trim()
    .min(10, "Please write a few words (at least 10 characters).")
    .max(2000, "Please keep your message under 2,000 characters."),
});

const oneOf = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { error: message });

export const customDesignSchema = z.object({
  ...base,
  pieceType: oneOf(PIECE_TYPES, "Please choose the kind of piece."),
  metal: oneOf(DESIGN_METALS, "Please choose a metal (or “Not sure yet”)."),
  budgetRange: oneOf(BUDGET_RANGES, "Please choose a budget range."),
  occasion: oneOf(DESIGN_OCCASIONS, "Please choose the occasion.").optional().or(z.literal("").transform(() => undefined)),
  neededBy: optionalText(10, "Please choose a valid date.").refine((v) => {
    if (v === undefined) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const date = new Date(`${v}T00:00:00Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return !Number.isNaN(date.getTime()) && date >= today;
  }, "Please choose a date from today onwards."),
  referenceLink: optionalText(500, "Please keep the link under 500 characters.").refine(
    (v) => v === undefined || /^https?:\/\/\S+\.\S+/.test(v),
    "Please paste a full link starting with https://",
  ),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your idea in a few words (at least 10 characters).")
    .max(2000, "Please keep your description under 2,000 characters."),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type CustomDesignInput = z.infer<typeof customDesignSchema>;

/** What a form action returns: idle, a graceful success, or errors with the submitted values echoed back. */
export type EnquiryFormState =
  | { status: "idle" }
  | { status: "success"; firstName: string }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<string, string>>;
      values: Record<string, string>;
      /** Changes on every failed submit, so the form re-mounts with the echoed values. */
      attempt: number;
    };

export const IDLE_STATE: EnquiryFormState = { status: "idle" };
