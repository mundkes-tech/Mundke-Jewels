import { CONTACT, SITE_NAME, SITE_URL } from "../site";

/*
 * Shared building blocks for transactional emails: plain HTML strings with
 * inline styles and table layout, the subset Gmail, Apple Mail and Outlook all
 * render. The layout is fluid (100% wide up to 600px), so it reads well on
 * phones without media queries, which Gmail does not always honour.
 * Web fonts are not loaded by most clients: headings fall back to Georgia.
 */

/** Brand palette (app/globals.css), as hex for inline styles. */
export const E = {
  cream: "#FAF7F2",
  ivory: "#F3EEE5",
  maroon: "#5A1A2B",
  gold: "#B8924A",
  charcoal: "#1F1B1A",
  muted: "#6F6661",
  line: "#E8E1D6",
} as const;

export const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
export const SANS = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

/** Escapes text for HTML (every customer- or form-supplied value goes through this). */
export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Absolute URL on the site (emails cannot use relative links). */
export function siteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** A small, email-safe JPEG of a product photo (Unsplash crops it on its CDN). */
export function emailImage(src: string, width = 120, height = 150): string {
  if (src.startsWith("/")) return siteUrl(src);
  if (src.startsWith("https://images.unsplash.com/")) {
    return `${src}?fm=jpg&fit=crop&w=${width * 2}&h=${height * 2}&q=75`;
  }
  return src;
}

export function eyebrow(text: string, color: string = E.gold): string {
  return `<p style="margin:0;font-family:${SANS};font-size:11px;line-height:16px;letter-spacing:3px;text-transform:uppercase;color:${color};">${esc(text)}</p>`;
}

export function hairline(width = 40, color: string = E.gold): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td width="${width}" height="1" style="width:${width}px;height:1px;font-size:0;line-height:0;background-color:${color};">&nbsp;</td></tr></table>`;
}

/** Full-width rule between sections. */
export function rule(color: string = E.line): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" style="height:1px;font-size:0;line-height:0;background-color:${color};">&nbsp;</td></tr></table>`;
}

/** "Bulletproof" button: a table cell, so it renders in every client. */
export function button(label: string, href: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
  <tr>
    <td align="center" bgcolor="${E.maroon}" style="background-color:${E.maroon};">
      <a href="${esc(href)}" target="_blank" style="display:inline-block;padding:18px 36px;font-family:${SANS};font-size:12px;line-height:14px;letter-spacing:3px;text-transform:uppercase;color:${E.cream};text-decoration:none;">${esc(label)}</a>
    </td>
  </tr>
</table>`;
}

export function paragraph(html: string, style = ""): string {
  return `<p style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:24px;color:${E.charcoal};${style}">${html}</p>`;
}

export function heading(html: string, size = 30): string {
  return `<h1 style="margin:0;font-family:${SERIF};font-size:${size}px;line-height:${Math.round(size * 1.2)}px;font-weight:400;color:${E.charcoal};">${html}</h1>`;
}

/** Italic maroon accent, the brand's highlighted phrase. */
export function accent(text: string): string {
  return `<em style="font-style:italic;color:${E.maroon};">${esc(text)}</em>`;
}

export const DEMO_NOTE =
  "This is a demo store: payments run in Stripe test mode and no real order has been placed or charged.";

/**
 * The page around every email: ivory surround, cream card, the wordmark with
 * a gold hairline, the body, then a quiet footer with the demo note.
 */
export function layout({ preheader, body, footerNote = DEMO_NOTE }: { preheader: string; body: string; footerNote?: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(SITE_NAME)}</title>
</head>
<body style="margin:0;padding:0;background-color:${E.ivory};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${E.ivory}" style="background-color:${E.ivory};">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${E.cream}" style="width:100%;max-width:600px;background-color:${E.cream};border:1px solid ${E.line};">
        <tr>
          <td align="center" style="padding:40px 24px 8px;">
            <a href="${esc(siteUrl("/"))}" target="_blank" style="text-decoration:none;">
              <span style="font-family:${SERIF};font-size:20px;line-height:24px;letter-spacing:6px;color:${E.charcoal};">MUNDKE&nbsp;JEWELS</span>
            </a>
          </td>
        </tr>
        <tr><td align="center" style="padding:12px 0 8px;">${hairline(40)}</td></tr>
        <tr>
          <td align="center" style="padding:0 24px 32px;font-family:${SANS};font-size:10px;line-height:14px;letter-spacing:3px;color:${E.gold};">EST. 1987</td>
        </tr>
        <tr>
          <td style="padding:0 28px 40px;">
${body}
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px;">${rule()}</td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 28px 36px;font-family:${SANS};font-size:12px;line-height:19px;color:${E.muted};">
            ${esc(CONTACT.boutique)} · ${esc(CONTACT.street)}, ${esc(CONTACT.city)}<br>
            <a href="${esc(CONTACT.phoneHref)}" style="color:${E.muted};text-decoration:none;">${esc(CONTACT.phone)}</a> ·
            <a href="mailto:${esc(CONTACT.email)}" style="color:${E.muted};text-decoration:underline;">${esc(CONTACT.email)}</a>
            <p style="margin:16px 0 0;font-family:${SANS};font-size:11px;line-height:17px;color:${E.gold};">${esc(footerNote)}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Text-version footer, matching the HTML one. */
export function textFooter(note: string = DEMO_NOTE): string {
  return [
    "—",
    `${SITE_NAME} · ${CONTACT.street}, ${CONTACT.city}`,
    `${CONTACT.phone} · ${CONTACT.email}`,
    "",
    note,
  ].join("\n");
}
