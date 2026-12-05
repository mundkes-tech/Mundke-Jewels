import Link from "next/link";
import { footerNav, INSTAGRAM_URL } from "@/lib/navigation";
import { CONTACT } from "@/lib/site";
import { FacebookIcon, InstagramIcon, PaymentIcons, PinterestIcon, YoutubeIcon } from "../ui/icons";
import NewsletterForm from "./NewsletterForm";
import TestModeNote from "./TestModeNote";

// Static on purpose: reading the clock at render time would make the footer dynamic.
const COPYRIGHT_YEAR = 2026;

const socials = [
  { label: "Instagram", href: INSTAGRAM_URL, Icon: InstagramIcon },
  { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
  { label: "Pinterest", href: "https://www.pinterest.com/", Icon: PinterestIcon },
  { label: "YouTube", href: "https://www.youtube.com/", Icon: YoutubeIcon },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-ink text-cream">
      <div className="container-luxe pt-20 md:pt-28">
        {/* Newsletter + brand */}
        <div className="grid gap-14 border-b border-cream/10 pb-16 md:pb-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-6 text-gold-soft">The Mundke Letter</p>
            <h2 className="max-w-lg text-3xl leading-[1.15] md:text-[2.75rem]">
              First looks at new collections, private viewings and stories from our atelier.
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-5 lg:col-span-5 lg:col-start-8">
            <NewsletterForm />
            <p className="text-xs leading-relaxed text-cream/55">
              By subscribing you agree to receive emails from Mundke Jewels. Unsubscribe at any time.
            </p>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-4 md:py-20">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex min-h-11 items-center font-serif text-xl tracking-[0.3em] lg:min-h-0">
              MUNDKE JEWELS
            </Link>
            <address className="mt-6 text-sm not-italic leading-loose text-cream/55">
              {CONTACT.street}
              <br />
              {CONTACT.city}
              <br />
              <a href={CONTACT.phoneHref} className="link-underline inline-flex min-h-11 items-center hover:text-cream lg:inline-block lg:min-h-0">
                {CONTACT.phone}
              </a>
              <br />
              <a href={`mailto:${CONTACT.email}`} className="link-underline inline-flex min-h-11 items-center hover:text-cream lg:inline-block lg:min-h-0">
                {CONTACT.email}
              </a>
            </address>
            <ul className="-ml-3 mt-6 flex items-center gap-0.5">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-11 items-center justify-center text-cream/60 transition-colors duration-500 hover:text-gold"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {footerNav.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="eyebrow mb-6 font-sans text-[0.62rem] text-gold-soft">{col.title}</h3>
              <ul className="flex flex-col md:gap-4">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="link-underline inline-flex min-h-11 items-center text-sm text-cream/65 transition-colors duration-500 hover:text-cream lg:inline-block lg:min-h-0">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-6 border-t border-cream/10 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <p className="text-xs tracking-wide text-cream/55">
              © {COPYRIGHT_YEAR} Mundke Jewels. A portfolio concept. All rights reserved.
            </p>
            <ul className="flex flex-wrap gap-x-6 text-xs tracking-wide text-cream/50">
              {[
                { label: "Privacy", href: "/privacy" },
                { label: "Terms", href: "/terms" },
                { label: "Shipping & Returns", href: "/shipping-returns" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline inline-flex min-h-11 items-center transition-colors duration-500 hover:text-cream lg:min-h-0">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <TestModeNote tone="dark" />
          </div>
          <PaymentIcons />
        </div>
      </div>
    </footer>
  );
}
