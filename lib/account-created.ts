import "server-only";
import { sendWelcomeEmail } from "./welcome-email";

interface NewAccount {
  id: string;
  name: string;
  email: string;
}

/**
 * Everything that follows a new account, called once by registerAction before
 * the client is signed in. It never throws: nothing here may block sign-up.
 *
 * The demo signs new clients straight in without verifying their email. Email
 * verification belongs here: issue a single-use token, email the link, and
 * record `emailVerifiedAt` on the user when it is opened; checkout can then
 * require a verified address in createCheckoutSession.
 */
export async function onAccountCreated(user: NewAccount): Promise<void> {
  await sendWelcomeEmail(user);
}
