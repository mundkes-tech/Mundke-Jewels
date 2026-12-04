import "server-only";
import { maskEmail, ownerEmail, sendEmail } from "./email";
import { ownerEnquiryEmail, type EmailEnquiry } from "./emails/templates";

export type EnquiryNotification = EmailEnquiry;

/**
 * OWNER NOTIFICATION HOOK. Called after every saved enquiry (contact and
 * custom design): emails the details to OWNER_EMAIL, with Reply-To set to the
 * client so the atelier can answer straight from their inbox.
 *
 * sendEmail never throws, and the caller saves the enquiry in MongoDB first,
 * so a failed email never loses an enquiry. Without OWNER_EMAIL it is skipped.
 */
export async function notifyOwnerOfEnquiry(enquiry: EnquiryNotification): Promise<void> {
  const to = ownerEmail();
  if (!to) {
    console.warn("[notify] OWNER_EMAIL is not set: enquiry saved, owner not emailed");
    return;
  }
  const result = await sendEmail({
    to,
    email: ownerEnquiryEmail(enquiry),
    replyTo: enquiry.email,
    idempotencyKey: `enquiry/${enquiry.id}`,
    tag: `owner-enquiry-${enquiry.type}`,
  });
  if (!result.ok && !("skipped" in result)) console.warn(`[notify] enquiry ${enquiry.id} saved, owner email to ${maskEmail(to)} failed`);
}
