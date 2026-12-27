/**
 * Where a visitor comes from, for limiting password guesses. Visitors can write whatever they like in the usual
 * header, so online ADDRESS_HEADER names the one the hosting company fills in itself.
 */
export function visitorAddress(sent: Headers, trusted = process.env.ADDRESS_HEADER): string {
  const address = trusted ? sent.get(trusted) : sent.get("x-forwarded-for")?.split(",")[0];
  return address?.trim() || "unknown";
}

/** Remembers a visitor's own checkout, so the rug they are paying for does not look taken to them. */
export const ORDER_COOKIE = "boho_order";
