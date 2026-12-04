import { sampleContactEnquiry, sampleCustomEnquiry, sampleOrder } from "@/lib/emails/fixtures";
import { esc } from "@/lib/emails/layout";
import { orderConfirmationEmail, ownerEnquiryEmail, ownerOrderEmail, welcomeEmail } from "@/lib/emails/templates";
import { orderUrl } from "@/lib/order-emails";

/*
 * DEV ONLY: preview every email in the browser without sending anything.
 *   /dev/emails                                   index
 *   /dev/emails?template=order-confirmation       HTML
 *   /dev/emails?template=order-confirmation&format=text
 * Returns 404 in production builds.
 */

const TEMPLATES = {
  "order-confirmation": () => orderConfirmationEmail(sampleOrder, { orderUrl: orderUrl({ orderNumber: sampleOrder.orderNumber, stripeSessionId: "cs_test_preview" }) }),
  "owner-order": () => ownerOrderEmail(sampleOrder),
  "owner-enquiry-contact": () => ownerEnquiryEmail(sampleContactEnquiry),
  "owner-enquiry-custom-design": () => ownerEnquiryEmail(sampleCustomEnquiry),
  welcome: () => welcomeEmail({ name: "Ananya Kulkarni" }),
} as const;

type TemplateName = keyof typeof TEMPLATES;

export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });

  const url = new URL(request.url);
  const name = url.searchParams.get("template");
  const format = url.searchParams.get("format");

  if (!name) {
    const rows = (Object.keys(TEMPLATES) as TemplateName[])
      .map((t) => {
        const { subject } = TEMPLATES[t]();
        return `<li><a href="?template=${t}">${esc(t)}</a> · <a href="?template=${t}&format=text">text</a><br><small>${esc(subject)}</small></li>`;
      })
      .join("");
    return new Response(
      `<!DOCTYPE html><meta charset="utf-8"><title>Email previews</title><body style="font-family:system-ui;padding:32px;line-height:1.7;background:#FAF7F2;color:#1F1B1A"><h1 style="font-weight:400">Email previews <small style="font-size:14px;color:#6F6661">(dev only, nothing is sent)</small></h1><ul>${rows}</ul></body>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }

  if (!(name in TEMPLATES)) return new Response(`Unknown template "${name}"`, { status: 404 });
  const email = TEMPLATES[name as TemplateName]();
  if (format === "text") {
    return new Response(`Subject: ${email.subject}\n\n${email.text}`, { headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  return new Response(email.html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
