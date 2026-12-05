import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import FadeIn from "@/components/ui/FadeIn";
import MapPlaceholder from "@/components/content/MapPlaceholder";
import PageHeader from "@/components/content/PageHeader";
import ContactForm from "@/components/forms/ContactForm";
import { CONTACT, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact & Private Viewings",
  description:
    "Visit the Mundke Jewels atelier on Laxmi Road, Pune, book a private viewing, or write to our concierge. Open Tuesday to Sunday, 11:00 to 20:30.",
  path: "/contact",
});

function Detail({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-5 border-t border-line py-6">
      <span aria-hidden className="mt-0.5 text-gold-ink">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="eyebrow text-[0.58rem] text-gold-ink">{label}</p>
        <div className="mt-2.5 text-[0.95rem] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

const iconClass = "size-[1.15rem]";

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Visit · Call · Write"
        title={
          <>
            We would love to <em className="text-maroon">see you</em>
          </>
        }
        intro="Come to the atelier for a private viewing over masala chai, or send us a note. A member of the family replies personally, usually within one working day."
      />

      <div className="container-luxe border-t border-line pb-24 pt-14 md:pb-32 md:pt-20">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-5">
            <FadeIn>
              <MapPlaceholder />
            </FadeIn>
            <FadeIn delay={0.1} className="mt-10">
              <address className="not-italic">
                <Detail icon={<MapPin strokeWidth={1} className={iconClass} />} label="The atelier">
                  <p>{CONTACT.boutique}</p>
                  <p className="text-muted">{CONTACT.street}</p>
                  <p className="text-muted">{CONTACT.city}</p>
                </Detail>
                <Detail icon={<Phone strokeWidth={1} className={iconClass} />} label="Telephone">
                  <a href={CONTACT.phoneHref} className="link-underline max-lg:-my-2.5 max-lg:py-2.5 [--underline-color:var(--color-gold)]">
                    {CONTACT.phone}
                  </a>
                </Detail>
                <Detail icon={<Mail strokeWidth={1} className={iconClass} />} label="Email">
                  <a href={`mailto:${CONTACT.email}`} className="link-underline break-all max-lg:-my-2.5 max-lg:py-2.5 [--underline-color:var(--color-gold)]">
                    {CONTACT.email}
                  </a>
                </Detail>
                <Detail icon={<MessageCircle strokeWidth={1} className={iconClass} />} label="WhatsApp">
                  <a
                    href={CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline max-lg:-my-2.5 max-lg:py-2.5 [--underline-color:var(--color-gold)]"
                  >
                    Message our concierge<span className="sr-only"> (opens WhatsApp in a new tab)</span>
                  </a>
                </Detail>
                <Detail icon={<Clock strokeWidth={1} className={iconClass} />} label="Opening hours">
                  <dl className="grid gap-1.5">
                    {CONTACT.hours.map((h) => (
                      <div key={h.days} className="flex flex-col sm:flex-row sm:justify-between sm:gap-x-6">
                        <dt>{h.days}</dt>
                        <dd className="text-muted">{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                </Detail>
              </address>
            </FadeIn>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div>
              <FadeIn>
                <p className="eyebrow flex items-center gap-4 text-gold-ink">
                  <span aria-hidden className="h-px w-8 bg-current opacity-70" />
                  Write to us
                </p>
                <h2 className="mt-5 text-[2.25rem] leading-[1.1] md:text-5xl">
                  Book a <em className="text-maroon">private viewing</em>
                </h2>
                <p className="mt-5 max-w-[46ch] text-[0.95rem] leading-relaxed text-muted">
                  Tell us what you are looking for and when you would like to visit. We will set the pieces aside and keep the
                  salon quiet for you.
                </p>
              </FadeIn>
              <FadeIn delay={0.1} className="mt-12">
                <ContactForm />
              </FadeIn>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
