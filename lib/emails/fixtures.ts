import type { EmailEnquiry, EmailOrder } from "./templates";

/** Sample data for the dev email previews (app/dev/emails). Fictional people, real catalogue pieces. */
export const sampleOrder: EmailOrder = {
  orderNumber: "MJ-2026-0042",
  items: [
    {
      name: "Rani Temple Necklace",
      slug: "rani-temple-necklace",
      image: "https://images.unsplash.com/photo-1601121141418-c1caa10a2a0b",
      metal: "Gold 22K",
      unitPrice: 428500,
      quantity: 1,
    },
    {
      name: "Classic Solitaire Ring",
      slug: "classic-solitaire-ring",
      image: "https://images.unsplash.com/photo-1598560917807-1bae44bd2be8",
      size: "12",
      metal: "Gold 18K",
      unitPrice: 385000,
      quantity: 1,
    },
    {
      name: "Petite Gold Hoops",
      slug: "petite-gold-hoops",
      image: "https://images.unsplash.com/photo-1608508644127-ba99d7732fee",
      metal: "Yellow Gold",
      unitPrice: 38600,
      quantity: 2,
    },
  ],
  subtotal: 890700,
  shipping: 0,
  total: 890700,
  customer: { name: "Ananya Kulkarni", email: "ananya@example.com", phone: "+91 98200 12345" },
  shippingAddress: { line1: "Flat 7, Saraswati Apartments", line2: "Prabhat Road, Erandwane", city: "Pune", state: "MH", postalCode: "411004", country: "IN" },
  paidAt: new Date("2026-12-04T10:15:00Z"),
  stripePaymentIntentId: "pi_3SampleSampleSample",
};

export const sampleContactEnquiry: EmailEnquiry = {
  id: "6b12875699d7d1c6b4468fe1",
  type: "contact",
  name: "Rohan Deshpande",
  email: "rohan@example.com",
  phone: "+91 98900 55555",
  message: "We would like to book a private viewing this Saturday afternoon for my sister's engagement. Could you keep a few solitaires aside, ideally under ₹4,00,000?",
};

export const sampleCustomEnquiry: EmailEnquiry = {
  id: "6b12876a99d7d1c6b4468fe2",
  type: "custom-design",
  name: "Meera Joshi",
  email: "meera@example.com",
  phone: "020 2445 0000",
  message: "I would love to rework my grandmother's old kundan necklace into a choker with matching jhumkas for my wedding in February.\n\nThe stones are original; I'd like to keep every one.",
  details: {
    pieceType: "Bridal set",
    metal: "Gold 22K",
    budgetRange: "₹3,00,000 – ₹5,00,000",
    occasion: "Bridal",
    neededBy: "2027-02-14",
    referenceLink: "https://www.pinterest.com/pin/123456/",
  },
};
