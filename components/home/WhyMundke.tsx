import { Gem, RefreshCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react";
import FadeIn from "../ui/FadeIn";

const promises: { title: string; body: string; Icon: LucideIcon }[] = [
  {
    title: "BIS Hallmarked Gold",
    body: "Every gram carries a government-certified HUID hallmark for guaranteed purity.",
    Icon: ShieldCheck,
  },
  {
    title: "Certified Diamonds",
    body: "Natural diamonds graded by IGI and GIA, with the certificate in every box.",
    Icon: Gem,
  },
  {
    title: "Lifetime Exchange",
    body: "Exchange or upgrade your gold at the prevailing rate, for as long as you own it.",
    Icon: RefreshCcw,
  },
  {
    title: "Free Insured Shipping",
    body: "Fully insured, tamper-proof delivery across India, complimentary above ₹10,000.",
    Icon: Truck,
  },
];

export default function WhyMundke() {
  return (
    <section id="care" aria-labelledby="why-title" className="border-y border-line bg-ivory">
      <div className="container-luxe py-20 md:py-28">
        <FadeIn className="mb-14 text-center md:mb-20">
          <p className="eyebrow text-gold-ink">The Mundke Promise</p>
          <h2 id="why-title" className="mt-5 text-3xl md:text-[2.75rem]">
            Why Mundke Jewels
          </h2>
        </FadeIn>

        <ul className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ title, body, Icon }, i) => (
            <li key={title} className="bg-ivory px-6 py-12 lg:py-6">
              <FadeIn delay={i * 0.1} className="flex flex-col items-center text-center">
                <Icon aria-hidden strokeWidth={0.9} className="size-9 text-gold-ink" />
                <h3 className="mt-7 font-serif text-xl">{title}</h3>
                <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-muted">{body}</p>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
