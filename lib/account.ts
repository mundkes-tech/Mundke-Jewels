import { z } from "zod";

/*
 * Account vocabulary shared by the auth server actions and the forms (plain
 * module: no server-only imports, safe on both sides).
 */

export const PASSWORD_MIN = 8;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Please enter your email address.")
  .max(254, "That email address is too long.")
  .pipe(z.email("Please enter a valid email address."));

const password = z.string().min(1, "Please enter your password.").max(200, "That password is too long.");

const newPassword = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
  .max(200, "Please use at most 200 characters.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use at least one letter and one number.");

const name = z.string().trim().min(2, "Please enter your name.").max(80, "Please use at most 80 characters.");

export const loginSchema = z.object({ email, password });
export const registerSchema = z.object({ name, email, password: newPassword });
export const nameSchema = z.object({ name });
export const passwordChangeSchema = z
  .object({ currentPassword: password, newPassword, confirmPassword: z.string() })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "The two passwords don't match." });

/** First name for greetings ("Ananya Mehta" → "Ananya"). */
export function firstName(full: string | null | undefined): string {
  return (full ?? "").trim().split(/\s+/)[0] ?? "";
}

/**
 * Only same-site paths are allowed after sign-in: "/account/orders" yes;
 * "https://evil.example", "//evil.example", "/\\evil" and anything odd fall
 * back to /account.
 */
export function safeCallbackUrl(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || value.length > 300) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  try {
    const url = new URL(value, "http://local.invalid");
    if (url.origin !== "http://local.invalid") return fallback;
    if (url.pathname.startsWith("/login") || url.pathname.startsWith("/register")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

/** Account form state: the same shape as the enquiry forms, so the shared fields work unchanged. */
export type AccountFormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | {
      status: "error";
      message: string;
      fieldErrors: Partial<Record<string, string>>;
      values: Record<string, string>;
      attempt: number;
    };

export const ACCOUNT_IDLE: AccountFormState = { status: "idle" };

/** Order statuses as clients read them. */
export const STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting payment",
  paid: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
