import "server-only";
import { sendEmail, type SendResult } from "./email";
import { welcomeEmail } from "./emails/templates";

/**
 * Welcome email for a new account, sent by the register action
 * (lib/actions/auth.ts) right after the user is created. The idempotency key
 * keeps a retried sign-up from sending it twice. Never throws.
 */
export function sendWelcomeEmail(user: { id: string; name?: string; email: string }): Promise<SendResult> {
  return sendEmail({
    to: user.email,
    email: welcomeEmail({ name: user.name }),
    idempotencyKey: `welcome/${user.id}`,
    tag: "welcome",
  });
}
