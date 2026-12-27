/** The owner's business number, used until a different one is saved in Settings. */
export const BUSINESS_WHATSAPP = "+254 110 671 507";

/** Kenyan numbers in any common form become 254XXXXXXXXX, the form WhatsApp links need. */
export function internationalNumber(number: string): string {
  const digits = number.replace(/\(0\)/, "").replace(/\D/g, "").replace(/^00/, "");
  if (/^0\d{9}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^[17]\d{8}$/.test(digits)) return `254${digits}`;
  return digits;
}

/** The start of a custom order. The customer fills in the blanks and adds their pictures. */
export const ORDER_MESSAGE = `Hi Boho Rugs, I’d like a custom rug.

Size (ft or cm):
Shape:
Colours:
Budget (optional):
Needed by (optional):
Delivery area:

My inspiration photos are in the next message.`;

/** With no number, WhatsApp opens and lets the person choose who to send the message to. */
export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${internationalNumber(number)}?text=${encodeURIComponent(message)}`;
}

/** Kenyan numbers need all 12 digits. Others follow the international limit of 10 to 15. */
export function isWhatsappNumber(number: string): boolean {
  if (!/^[+\d\s()-]+$/.test(number)) return false;
  const digits = internationalNumber(number);
  return digits.startsWith("254") ? digits.length === 12 : /^[1-9]\d{9,14}$/.test(digits);
}

/** A Kenyan mobile number as 2547XXXXXXXX or 2541XXXXXXXX, the form M-Pesa needs. Null for anything else. */
export function mpesaNumber(number: string): string | null {
  if (!/^[+\d\s()-]+$/.test(number)) return null;
  const digits = internationalNumber(number);
  return /^254[17]\d{8}$/.test(digits) ? digits : null;
}

/** 254712345678 as people here write it: 0712 345 678. */
export const localNumber = (digits: string) => digits.replace(/^254(\d{3})(\d{3})(\d{3})$/, "0$1 $2 $3");
