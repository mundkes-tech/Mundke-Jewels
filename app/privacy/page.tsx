import PolicyPage from "@/components/content/PolicyPage";
import { CONTACT, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Mundke Jewels collects, uses and protects your personal information when you shop, enquire or create an account, and the choices you have about it.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title={
        <>
          Your privacy, <em className="text-maroon">respected</em>
        </>
      }
      intro="We ask only for what we need to make, deliver and care for your jewellery, and we never sell your information."
      updated="1 December 2026"
      sections={[
        {
          id: "what-we-collect",
          title: "What we collect",
          body: (
            <ul>
              <li><strong>Orders:</strong> your name, email, phone number and delivery address.</li>
              <li><strong>Enquiries:</strong> the details you share through our contact and commission forms.</li>
              <li><strong>Newsletter:</strong> your email address, if you choose to subscribe.</li>
              <li><strong>Your bag and wishlist</strong> are kept in your own browser, not on our servers.</li>
            </ul>
          ),
        },
        {
          id: "payments",
          title: "Payments",
          body: (
            <p>
              Card payments are handled entirely by our payment partner, Stripe, on its secure page. Your card details never pass
              through or rest on our systems. We receive only confirmation that the payment succeeded.
            </p>
          ),
        },
        {
          id: "how-we-use-it",
          title: "How we use it",
          body: (
            <p>
              To process and deliver your order, reply to your enquiries, provide aftercare and, only if you have opted in, to send
              our letter about new collections and private viewings. You can unsubscribe from any email in one click.
            </p>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <p>
              Only the partners who help us serve you: our insured courier, our payment processor and our hosting provider, each
              bound to use your information solely for that purpose. We never sell or rent personal information.
            </p>
          ),
        },
        {
          id: "your-rights",
          title: "Your choices",
          body: (
            <p>
              You may ask to see, correct or delete the information we hold about you at any time by writing to{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. We will respond within 30 days, in line with India&rsquo;s
              Digital Personal Data Protection Act, 2023.
            </p>
          ),
        },
      ]}
    />
  );
}
