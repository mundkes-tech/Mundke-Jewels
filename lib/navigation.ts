export interface NavLink {
  label: string;
  href: string;
}

/** Desktop links beside "Collections" (which opens the category mega-menu). */
export const primaryNav: NavLink[] = [
  { label: "Bridal", href: "/bridal" },
  { label: "Heritage", href: "/shop?metal=gold-22k" },
];

/** Quieter links in the mobile menu, below the collections. */
export const secondaryNav: NavLink[] = [
  { label: "Our Story", href: "/about" },
  { label: "Custom Design", href: "/custom-design" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/shop?sort=new" },
      { label: "Bestsellers", href: "/shop" },
      { label: "The Bridal Edit", href: "/bridal" },
      { label: "Gifting", href: "/shop?occasion=gifting" },
      { label: "Custom Design", href: "/custom-design" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { label: "Book an Appointment", href: "/contact" },
      { label: "Shipping & Returns", href: "/shipping-returns" },
      { label: "Lifetime Exchange", href: "/shipping-returns#lifetime-exchange" },
      { label: "Ring Size Guide", href: "/faq#sizing" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "The Maison",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Craftsmanship", href: "/about#craftsmanship" },
      { label: "Certification", href: "/about#certification" },
      { label: "Contact", href: "/contact" },
      { label: "My Account", href: "/account" },
    ],
  },
];

export const INSTAGRAM_HANDLE = "@mundkejewels";
export const INSTAGRAM_URL = "https://www.instagram.com/";
