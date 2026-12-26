/** The owner's business number, used until a different one is saved in Settings. */
export const BUSINESS_WHATSAPP = "+254 110 671 507";

/** Kenyan numbers in any common form become 254XXXXXXXXX, the form WhatsApp links need. */
function internationalNumber(number: string): string {
  const digits = number.replace(/\(0\)/, "").replace(/\D/g, "").replace(/^00/, "");
  if (/^0\d{9}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^[17]\d{8}$/.test(digits)) return `254${digits}`;
  return digits;
}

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
