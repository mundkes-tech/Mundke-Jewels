import { formatPrice } from "../format";
import { CONTACT, SITE_NAME } from "../site";
import {
  E,
  SANS,
  SERIF,
  accent,
  button,
  emailImage,
  esc,
  eyebrow,
  hairline,
  heading,
  layout,
  paragraph,
  rule,
  siteUrl,
  textFooter,
  type RenderedEmail,
} from "./layout";

/*
 * Transactional email templates. Each returns { subject, html, text }: the
 * text version is a real, readable alternative, not stripped HTML.
 */

/** What the templates need from an order (a subset of OrderDoc, so previews can use fixtures). */
export interface EmailOrder {
  orderNumber: string;
  items: { name: string; slug: string; image: string; size?: string; metal?: string; unitPrice: number; quantity: number }[];
  subtotal: number;
  shipping: number;
  total: number;
  customer?: { name?: string; email?: string; phone?: string };
  shippingAddress?: { line1?: string; line2?: string; city?: string; state?: string; postalCode?: string; country?: string };
  paidAt?: Date;
  stripePaymentIntentId?: string;
}

export interface EmailEnquiry {
  id: string;
  type: "contact" | "custom-design";
  name: string;
  email: string;
  phone?: string;
  message: string;
  details?: Record<string, string | undefined>;
}

const COUNTRY_NAMES: Record<string, string> = { IN: "India" };

function addressLines(a: EmailOrder["shippingAddress"]): string[] {
  if (!a) return [];
  return [
    a.line1,
    a.line2,
    [a.city, a.state].filter(Boolean).join(", ") + (a.postalCode ? ` ${a.postalCode}` : ""),
    a.country ? (COUNTRY_NAMES[a.country] ?? a.country) : undefined,
  ].filter((l): l is string => Boolean(l && l.trim()));
}

function firstName(name?: string): string {
  return name?.trim().split(/\s+/)[0] ?? "";
}

function itemDetail(item: EmailOrder["items"][number]): string {
  return [item.size ? `Size ${item.size}` : null, item.metal, item.quantity > 1 ? `Qty ${item.quantity}` : null].filter(Boolean).join(" · ");
}

function dateIST(d?: Date): string {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(d ?? new Date());
}

/** Item rows: photo, name, size · metal · qty, and the line price. */
function itemsTable(order: EmailOrder): string {
  const rows = order.items
    .map(
      (item) => `<tr>
  <td width="72" valign="top" style="width:72px;padding:16px 16px 16px 0;border-bottom:1px solid ${E.line};">
    <a href="${esc(siteUrl(`/product/${item.slug}`))}" target="_blank"><img src="${esc(emailImage(item.image, 72, 90))}" width="72" height="90" alt="${esc(item.name)}" style="display:block;width:72px;height:90px;border:0;object-fit:cover;background-color:${E.ivory};"></a>
  </td>
  <td valign="top" style="padding:16px 0;border-bottom:1px solid ${E.line};">
    <p style="margin:0;font-family:${SERIF};font-size:17px;line-height:22px;color:${E.charcoal};">${esc(item.name)}</p>
    <p style="margin:6px 0 0;font-family:${SANS};font-size:12px;line-height:18px;color:${E.muted};">${esc(itemDetail(item))}</p>
  </td>
  <td valign="top" align="right" style="padding:16px 0 16px 12px;border-bottom:1px solid ${E.line};font-family:${SANS};font-size:14px;line-height:22px;color:${E.charcoal};white-space:nowrap;">${esc(formatPrice(item.unitPrice * item.quantity))}</td>
</tr>`,
    )
    .join("\n");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${E.line};">${rows}</table>`;
}

function totalsTable(order: EmailOrder): string {
  const row = (label: string, value: string, strong = false) => `<tr>
  <td style="padding:6px 0;font-family:${strong ? SERIF : SANS};font-size:${strong ? 18 : 14}px;line-height:22px;color:${strong ? E.charcoal : E.muted};">${esc(label)}</td>
  <td align="right" style="padding:6px 0;font-family:${SANS};font-size:${strong ? 16 : 14}px;line-height:22px;color:${E.charcoal};white-space:nowrap;">${esc(value)}</td>
</tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">
${row("Subtotal", formatPrice(order.subtotal))}
${row("Shipping", order.shipping === 0 ? "Complimentary" : formatPrice(order.shipping))}
<tr><td colspan="2" style="padding:8px 0;">${rule()}</td></tr>
${row("Total", formatPrice(order.total), true)}
<tr><td colspan="2" style="padding:2px 0 0;font-family:${SANS};font-size:11px;line-height:16px;color:${E.muted};">Taxes included</td></tr>
</table>`;
}

function textItems(order: EmailOrder): string {
  return order.items
    .map((i) => `- ${i.name}${itemDetail(i) ? ` (${itemDetail(i)})` : ""}: ${formatPrice(i.unitPrice * i.quantity)}`)
    .join("\n");
}

function textTotals(order: EmailOrder): string {
  return [
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Shipping: ${order.shipping === 0 ? "Complimentary" : formatPrice(order.shipping)}`,
    `Total: ${formatPrice(order.total)} (taxes included)`,
  ].join("\n");
}

// ── Customer: order confirmation ──────────────────────────────────────────────

export function orderConfirmationEmail(order: EmailOrder, { orderUrl }: { orderUrl: string }): RenderedEmail {
  const name = firstName(order.customer?.name);
  const address = addressLines(order.shippingAddress);
  const subject = `Your Mundke Jewels order ${order.orderNumber}`;

  const body = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td align="center" style="padding:8px 0 4px;">${eyebrow("Order confirmed")}</td></tr>
  <tr><td align="center" style="padding:14px 0 8px;">${heading(`Thank you${name ? `, ${accent(name)}` : ""}`)}</td></tr>
  <tr><td align="center" style="padding:4px 0 28px;">
    ${paragraph(`Your pieces are being prepared at our atelier on Laxmi Road. We will write again the moment they leave us, insured and tracked.`, "text-align:center;color:" + E.muted + ";margin:0;")}
  </td></tr>
  <tr><td align="center" style="padding:0 0 32px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
      <td style="padding:14px 22px;border:1px solid ${E.line};font-family:${SANS};font-size:11px;line-height:16px;letter-spacing:3px;text-transform:uppercase;color:${E.muted};">Order&nbsp;<span style="color:${E.charcoal};letter-spacing:2px;">${esc(order.orderNumber)}</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:0 0 4px;">${eyebrow("Your pieces")}</td></tr>
  <tr><td style="padding:12px 0 0;">${itemsTable(order)}</td></tr>
  <tr><td style="padding:8px 0 0;">${totalsTable(order)}</td></tr>
  ${
    address.length
      ? `<tr><td style="padding:32px 0 0;">${eyebrow("Delivering to")}
    <p style="margin:12px 0 0;font-family:${SANS};font-size:14px;line-height:22px;color:${E.charcoal};">${order.customer?.name ? `${esc(order.customer.name)}<br>` : ""}${address.map(esc).join("<br>")}</p></td></tr>`
      : ""
  }
  <tr><td align="center" style="padding:40px 0 8px;">${button("View your order", orderUrl)}</td></tr>
  <tr><td align="center" style="padding:24px 0 0;">${hairline(24)}</td></tr>
  <tr><td align="center" style="padding:20px 0 0;">
    ${paragraph(`Every piece is BIS hallmarked and arrives with its certificate. Questions? Reply to this email or call ${esc(CONTACT.phone)}.`, "text-align:center;font-size:13px;line-height:21px;color:" + E.muted + ";margin:0;")}
  </td></tr>
</table>`;

  const text = [
    `${SITE_NAME.toUpperCase()}`,
    "",
    `Thank you${name ? `, ${name}` : ""}. Your order is confirmed.`,
    `Order ${order.orderNumber}`,
    "",
    "Your pieces",
    textItems(order),
    "",
    textTotals(order),
    ...(address.length ? ["", "Delivering to", ...(order.customer?.name ? [order.customer.name] : []), ...address] : []),
    "",
    `View your order: ${orderUrl}`,
    "",
    `Every piece is BIS hallmarked and arrives with its certificate. Questions? Reply to this email or call ${CONTACT.phone}.`,
    "",
    textFooter(),
  ].join("\n");

  return {
    subject,
    html: layout({ preheader: `Order ${order.orderNumber} is confirmed: ${formatPrice(order.total)}. Thank you for choosing Mundke Jewels.`, body }),
    text,
  };
}

// ── Owner: new paid order ─────────────────────────────────────────────────────

function detailRows(rows: [string, string | undefined][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${E.line};">
${rows
  .filter(([, v]) => v !== undefined && v !== "")
  .map(
    ([k, v]) => `<tr>
  <td valign="top" width="130" style="width:130px;padding:10px 12px 10px 0;border-bottom:1px solid ${E.line};font-family:${SANS};font-size:11px;line-height:18px;letter-spacing:2px;text-transform:uppercase;color:${E.muted};">${esc(k)}</td>
  <td valign="top" style="padding:10px 0;border-bottom:1px solid ${E.line};font-family:${SANS};font-size:14px;line-height:21px;color:${E.charcoal};white-space:pre-wrap;word-break:break-word;">${esc(v)}</td>
</tr>`,
  )
  .join("\n")}
</table>`;
}

function textRows(rows: [string, string | undefined][]): string {
  return rows
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}

export function ownerOrderEmail(order: EmailOrder, { stripeTestMode = true }: { stripeTestMode?: boolean } = {}): RenderedEmail {
  const address = addressLines(order.shippingAddress);
  const pieces = order.items.reduce((n, i) => n + i.quantity, 0);
  const subject = `New order ${order.orderNumber}: ${formatPrice(order.total)}`;
  const stripeUrl = order.stripePaymentIntentId
    ? `https://dashboard.stripe.com/${stripeTestMode ? "test/" : ""}payments/${order.stripePaymentIntentId}`
    : undefined;
  const rows: [string, string | undefined][] = [
    ["Order", order.orderNumber],
    ["Paid", dateIST(order.paidAt)],
    ["Customer", order.customer?.name],
    ["Email", order.customer?.email],
    ["Phone", order.customer?.phone],
    ["Ship to", address.join("\n")],
  ];

  const body = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td style="padding:8px 0 4px;">${eyebrow("New paid order")}</td></tr>
  <tr><td style="padding:12px 0 24px;">${heading(`${esc(formatPrice(order.total))} · ${pieces} ${pieces === 1 ? "piece" : "pieces"}`, 26)}</td></tr>
  <tr><td>${detailRows(rows)}</td></tr>
  <tr><td style="padding:28px 0 0;">${eyebrow("Items")}</td></tr>
  <tr><td style="padding:12px 0 0;">${itemsTable(order)}</td></tr>
  <tr><td style="padding:8px 0 0;">${totalsTable(order)}</td></tr>
  ${stripeUrl ? `<tr><td align="center" style="padding:36px 0 0;">${button("Open in Stripe", stripeUrl)}</td></tr>` : ""}
</table>`;

  const text = [
    `New paid order ${order.orderNumber}: ${formatPrice(order.total)} (${pieces} ${pieces === 1 ? "piece" : "pieces"})`,
    "",
    textRows(rows),
    "",
    "Items",
    textItems(order),
    "",
    textTotals(order),
    ...(stripeUrl ? ["", `Stripe: ${stripeUrl}`] : []),
    "",
    textFooter("Sent to the atelier for every paid order. " + "Demo store: Stripe test mode."),
  ].join("\n");

  return {
    subject,
    html: layout({
      preheader: `${order.customer?.name ?? "A client"} ordered ${pieces} ${pieces === 1 ? "piece" : "pieces"} for ${formatPrice(order.total)}.`,
      body,
      footerNote: "Sent to the atelier for every paid order. Demo store: Stripe test mode.",
    }),
    text,
  };
}

// ── Owner: new enquiry ────────────────────────────────────────────────────────

const DETAIL_LABELS: Record<string, string> = {
  pieceType: "Piece",
  metal: "Metal",
  budgetRange: "Budget",
  occasion: "Occasion",
  neededBy: "Needed by",
  referenceLink: "Reference",
};

export function ownerEnquiryEmail(enquiry: EmailEnquiry): RenderedEmail {
  const isCommission = enquiry.type === "custom-design";
  const kind = isCommission ? "Custom design enquiry" : "Contact enquiry";
  const subject = `${kind} from ${enquiry.name}`;
  const rows: [string, string | undefined][] = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone],
    ...Object.entries(DETAIL_LABELS).map(([key, label]): [string, string | undefined] => [label, enquiry.details?.[key]]),
  ];
  const replyHref = `mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: your ${isCommission ? "commission" : "message"} to Mundke Jewels`)}`;

  const body = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td style="padding:8px 0 4px;">${eyebrow(kind)}</td></tr>
  <tr><td style="padding:12px 0 24px;">${heading(esc(enquiry.name), 28)}</td></tr>
  <tr><td>${detailRows(rows)}</td></tr>
  <tr><td style="padding:28px 0 0;">${eyebrow(isCommission ? "Their idea" : "Message")}</td></tr>
  <tr><td style="padding:12px 0 0;">
    <div style="padding:18px 20px;background-color:${E.ivory};border-left:2px solid ${E.gold};font-family:${SANS};font-size:15px;line-height:24px;color:${E.charcoal};white-space:pre-wrap;word-break:break-word;">${esc(enquiry.message)}</div>
  </td></tr>
  <tr><td align="center" style="padding:36px 0 0;">${button(`Reply to ${enquiry.name.split(/\s+/)[0]}`, replyHref)}</td></tr>
  <tr><td align="center" style="padding:20px 0 0;font-family:${SANS};font-size:12px;line-height:18px;color:${E.muted};">Saved in MongoDB as enquiry ${esc(enquiry.id)} (status “new”).</td></tr>
</table>`;

  const text = [
    `${kind} from ${enquiry.name}`,
    "",
    textRows(rows),
    "",
    isCommission ? "Their idea:" : "Message:",
    enquiry.message,
    "",
    `Reply: ${enquiry.email}`,
    `Saved as enquiry ${enquiry.id} (status "new").`,
    "",
    textFooter("Sent to the atelier for every new enquiry. Demo store."),
  ].join("\n");

  return {
    subject,
    html: layout({
      preheader: enquiry.message.slice(0, 120),
      body,
      footerNote: "Sent to the atelier for every new enquiry. Demo store.",
    }),
    text,
  };
}

// ── Customer: welcome ─────────────────────────────────────────────────────────

export function welcomeEmail({ name }: { name?: string }): RenderedEmail {
  const first = firstName(name);
  const subject = "Welcome to Mundke Jewels";
  const body = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr><td align="center" style="padding:8px 0 4px;">${eyebrow("Welcome")}</td></tr>
  <tr><td align="center" style="padding:14px 0 20px;">${heading(`${first ? `${esc(first)}, you are ` : "You are "}${accent("one of us")}`)}</td></tr>
  <tr><td align="center">
    ${paragraph(
      "Since 1987, families have climbed the stairs on Laxmi Road to choose the pieces they will one day pass on. Your account keeps your orders, sizes and wishlist in one place, and brings you first invitations to private viewings.",
      `text-align:center;color:${E.muted};max-width:440px;margin:0 auto 32px;`,
    )}
  </td></tr>
  <tr><td align="center">${button("Explore the collection", siteUrl("/shop"))}</td></tr>
  <tr><td align="center" style="padding:28px 0 0;">
    <a href="${esc(siteUrl("/bridal"))}" target="_blank" style="font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${E.charcoal};text-decoration:underline;text-decoration-color:${E.gold};">The Bridal Edit</a>
    <span style="color:${E.gold};">&nbsp;&nbsp;·&nbsp;&nbsp;</span>
    <a href="${esc(siteUrl("/custom-design"))}" target="_blank" style="font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${E.charcoal};text-decoration:underline;text-decoration-color:${E.gold};">Create your own</a>
  </td></tr>
</table>`;
  const text = [
    SITE_NAME.toUpperCase(),
    "",
    `Welcome${first ? `, ${first}` : ""}.`,
    "",
    "Since 1987, families have climbed the stairs on Laxmi Road to choose the pieces they will one day pass on. Your account keeps your orders, sizes and wishlist in one place, and brings you first invitations to private viewings.",
    "",
    `Explore the collection: ${siteUrl("/shop")}`,
    `The Bridal Edit: ${siteUrl("/bridal")}`,
    `Create your own: ${siteUrl("/custom-design")}`,
    "",
    textFooter("This is a demo store."),
  ].join("\n");
  return { subject, html: layout({ preheader: "Your Mundke Jewels account is ready.", body, footerNote: "This is a demo store." }), text };
}
