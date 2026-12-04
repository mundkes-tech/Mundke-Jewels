const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Format whole rupees in Indian grouping, e.g. 428500 -> "₹4,28,500". */
export function formatPrice(amount: number): string {
  return inr.format(amount);
}

/** Indian mobile numbers as "+91 98200 12345"; anything else is returned as given. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  const m = /^(?:\+?91)?0?([6-9]\d{4})(\d{5})$/.exec(digits);
  return m ? `+91 ${m[1]} ${m[2]}` : phone;
}
