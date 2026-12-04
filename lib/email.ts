import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Resend } from "resend";
import type { RenderedEmail } from "./emails/layout";

/*
 * Email sending (Resend). sendEmail NEVER throws: it resolves to a result and
 * logs failures, so an email problem can never break checkout, the Stripe
 * webhook or a form submission.
 *
 * Env (names only, values in .env.local / Vercel):
 *  - RESEND_API_KEY  without it: in development each email is written to
 *                    .email-outbox/ (gitignored) instead, so flows can be tested
 *                    end to end; in production sending is skipped and logged.
 *  - EMAIL_FROM      sender, e.g. "Mundke Jewels <orders@your-domain.in>".
 *                    Defaults to Resend's shared test sender, which can only
 *                    deliver to the Resend account's own address.
 *  - OWNER_EMAIL     where order and enquiry notifications go
 */

export const DEFAULT_FROM = "Mundke Jewels <onboarding@resend.dev>";

export type SendResult = { ok: true; id: string } | { ok: false; skipped?: true; error: string };

const globalForResend = globalThis as typeof globalThis & { __resend?: Resend };

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  return (globalForResend.__resend ??= new Resend(key));
}

/** Webmail domains can never be verified in Resend, so they can't be the sender. */
const WEBMAIL = /@(gmail|googlemail|yahoo|ymail|outlook|hotmail|live|icloud|me|proton|protonmail|rediffmail)\.[a-z.]+>?$/i;
let warnedWebmail = false;

export function emailFrom(): string {
  const configured = process.env.EMAIL_FROM?.trim();
  if (!configured) return DEFAULT_FROM;
  if (WEBMAIL.test(configured)) {
    if (!warnedWebmail) {
      warnedWebmail = true;
      console.warn("[email] EMAIL_FROM is a webmail address, which Resend cannot send from; using Resend's test sender instead.");
    }
    return DEFAULT_FROM;
  }
  return configured;
}

export function ownerEmail(): string | null {
  return process.env.OWNER_EMAIL?.trim() || null;
}

/** Masks an address for logs: "mohil@example.com" → "mo***@example.com". */
export function maskEmail(address: string): string {
  const [user, domain] = address.split("@");
  return domain ? `${user.slice(0, 2)}***@${domain}` : "***";
}

export async function sendEmail({
  to,
  email,
  replyTo,
  idempotencyKey,
  tag,
}: {
  to: string;
  email: RenderedEmail;
  replyTo?: string;
  /** Resend de-duplicates sends with the same key for 24 h (a second guard behind our own flags). */
  idempotencyKey?: string;
  /** Short label for logs, e.g. "order-confirmation". */
  tag: string;
}): Promise<SendResult> {
  const resend = client();
  if (!resend && process.env.NODE_ENV !== "production") return writeToOutbox(to, email, tag);
  if (!resend) {
    console.warn(`[email] ${tag}: RESEND_API_KEY is not set, not sending to ${maskEmail(to)}`);
    return { ok: false, skipped: true, error: "RESEND_API_KEY is not set" };
  }

  try {
    const { data, error } = await resend.emails.send(
      {
        from: emailFrom(),
        to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(replyTo ? { replyTo } : {}),
        tags: [{ name: "category", value: tag.replace(/[^a-zA-Z0-9_-]/g, "_") }],
      },
      idempotencyKey ? { idempotencyKey } : undefined,
    );
    if (error || !data) {
      const message = error ? `${error.name}: ${error.message}` : "no response data";
      console.error(`[email] ${tag} to ${maskEmail(to)} failed: ${message}`);
      return { ok: false, error: message };
    }
    console.info(`[email] ${tag} sent to ${maskEmail(to)} (${data.id})`);
    return { ok: true, id: data.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[email] ${tag} to ${maskEmail(to)} threw: ${message}`);
    return { ok: false, error: message };
  }
}

/** Development without RESEND_API_KEY: save the email locally instead of sending it. */
async function writeToOutbox(to: string, email: RenderedEmail, tag: string): Promise<SendResult> {
  try {
    const dir = join(process.cwd(), ".email-outbox");
    await mkdir(dir, { recursive: true });
    const id = `${new Date().toISOString().replace(/[:.]/g, "-")}-${tag}`;
    const meta = `<!-- to: ${maskEmail(to)} | from: ${emailFrom()} | subject: ${email.subject} -->\n`;
    await writeFile(join(dir, `${id}.html`), meta + email.html, "utf8");
    await writeFile(join(dir, `${id}.txt`), `To: ${maskEmail(to)}\nSubject: ${email.subject}\n\n${email.text}`, "utf8");
    console.info(`[email] ${tag}: no RESEND_API_KEY, written to .email-outbox/${id}.html`);
    return { ok: true, id: `outbox:${id}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[email] ${tag}: could not write to the outbox: ${message}`);
    return { ok: false, error: message };
  }
}
