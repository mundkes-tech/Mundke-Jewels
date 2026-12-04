"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { z } from "zod";
import { BCRYPT_COST, auth, signIn, signOut, updateSession } from "@/auth";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import {
  type AccountFormState,
  loginSchema,
  nameSchema,
  passwordChangeSchema,
  registerSchema,
  safeCallbackUrl,
} from "../account";
import { dbConnect } from "../db";
import { HONEYPOT_FIELD } from "../enquiry";
import { clientIp, rateLimit } from "../rate-limit";
import { sendWelcomeEmail } from "../welcome-email";

/*
 * Account actions. Messages never say whether an email is registered:
 * sign-in failures all read "email or password not recognised", and a
 * duplicate registration gets the same neutral answer as any other refusal.
 * Attempts are rate limited per IP (and per email for sign-in), in memory:
 * see lib/rate-limit.ts for the serverless caveat.
 */

const MINUTE = 60_000;
const SIGN_IN_FAILED = "That email and password combination wasn't recognised. Please check both and try again.";
const TOO_MANY = (seconds: number) => {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  return `Too many attempts. Please wait about ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`;
};

function fail(message: string, values: Record<string, string> = {}, fieldErrors: Partial<Record<string, string>> = {}): AccountFormState {
  return { status: "error", message, fieldErrors, values, attempt: Date.now() };
}

function firstErrors(error: z.ZodError): Partial<Record<string, string>> {
  return Object.fromEntries(
    Object.entries(z.flattenError(error).fieldErrors).map(([field, messages]) => [field, (messages as string[] | undefined)?.[0]]),
  );
}

const str = (formData: FormData, key: string, max = 300) => {
  const v = formData.get(key);
  return typeof v === "string" ? v.slice(0, max) : "";
};

/** signIn() redirects by throwing; only Auth.js's own errors mean "wrong credentials". */
async function signInOrFail(email: string, password: string, redirectTo: string, values: Record<string, string>) {
  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) return fail(SIGN_IN_FAILED, values);
    throw error; // the redirect
  }
  return fail(SIGN_IN_FAILED, values);
}

export async function loginAction(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = { email: str(formData, "email", 254) };
  const callbackUrl = safeCallbackUrl(str(formData, "callbackUrl"));

  const parsed = loginSchema.safeParse({ email: values.email, password: str(formData, "password", 200) });
  if (!parsed.success) return fail("Please check the highlighted details.", values, firstErrors(parsed.error));

  const ip = clientIp(await headers());
  const byIp = rateLimit(`login:ip:${ip}`, 10, 10 * MINUTE);
  const byEmail = rateLimit(`login:email:${parsed.data.email}`, 5, 10 * MINUTE);
  if (!byIp.ok || !byEmail.ok) return fail(TOO_MANY(Math.max(byIp.retryAfterSeconds, byEmail.retryAfterSeconds)), values);

  return signInOrFail(parsed.data.email, parsed.data.password, callbackUrl, values);
}

export async function registerAction(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = { name: str(formData, "name", 80), email: str(formData, "email", 254) };
  const callbackUrl = safeCallbackUrl(str(formData, "callbackUrl"));

  // Bots that fill the hidden field get a neutral answer and nothing is created.
  if (str(formData, HONEYPOT_FIELD).trim()) return fail("We couldn't create your account just now. Please try again later.", values);

  const parsed = registerSchema.safeParse({ ...values, password: str(formData, "password", 200) });
  if (!parsed.success) return fail("Please check the highlighted details.", values, firstErrors(parsed.error));

  const ip = clientIp(await headers());
  const limit = rateLimit(`register:${ip}`, 5, 60 * MINUTE);
  if (!limit.ok) return fail(TOO_MANY(limit.retryAfterSeconds), values);

  const { name, email, password } = parsed.data;
  let userId: string;
  try {
    await dbConnect();
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    const user = await User.create({ name, email, passwordHash });
    userId = String(user._id);
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) {
      // Already registered: the same neutral answer as any other refusal.
      return fail("We couldn't create an account with these details. If you've shopped with us before, try signing in.", values);
    }
    console.error("[auth] register failed:", error instanceof Error ? error.message : error);
    return fail("We couldn't create your account just now. Please try again in a moment.", values);
  }

  try {
    // Earlier guest orders placed with this email now appear under the account.
    const linked = await Order.updateMany(
      { "customer.email": email, userId: { $exists: false }, status: { $in: ["paid", "shipped", "delivered"] } },
      { $set: { userId } },
    );
    if (linked.modifiedCount) console.info(`[auth] linked ${linked.modifiedCount} earlier order(s) to a new account`);
  } catch (error) {
    console.error("[auth] could not link earlier orders:", error instanceof Error ? error.message : error);
  }

  await sendWelcomeEmail({ id: userId, name, email }); // never throws

  return signInOrFail(email, password, callbackUrl, values);
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function updateNameAction(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const session = await auth();
  if (!session?.user?.id) return fail("Your session has ended. Please sign in again.");

  const values = { name: str(formData, "name", 80) };
  const parsed = nameSchema.safeParse(values);
  if (!parsed.success) return fail("Please check your name.", values, firstErrors(parsed.error));

  try {
    await dbConnect();
    await User.updateOne({ _id: session.user.id }, { $set: { name: parsed.data.name } });
    await updateSession({ user: { name: parsed.data.name } });
  } catch (error) {
    console.error("[auth] name update failed:", error instanceof Error ? error.message : error);
    return fail("We couldn't save your name just now. Please try again.", values);
  }
  return { status: "success", message: "Your name has been updated." };
}

export async function changePasswordAction(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const session = await auth();
  if (!session?.user?.id) return fail("Your session has ended. Please sign in again.");

  const parsed = passwordChangeSchema.safeParse({
    currentPassword: str(formData, "currentPassword", 200),
    newPassword: str(formData, "newPassword", 200),
    confirmPassword: str(formData, "confirmPassword", 200),
  });
  if (!parsed.success) return fail("Please check the highlighted fields.", {}, firstErrors(parsed.error));

  const limit = rateLimit(`password:${session.user.id}`, 5, 15 * MINUTE);
  if (!limit.ok) return fail(TOO_MANY(limit.retryAfterSeconds));

  try {
    await dbConnect();
    const user = await User.findById(session.user.id).select("+passwordHash");
    if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
      return fail("Your current password isn't correct.", {}, { currentPassword: "Your current password isn't correct." });
    }
    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, BCRYPT_COST);
    await user.save();
  } catch (error) {
    console.error("[auth] password change failed:", error instanceof Error ? error.message : error);
    return fail("We couldn't change your password just now. Please try again.");
  }
  return { status: "success", message: "Your password has been changed." };
}
