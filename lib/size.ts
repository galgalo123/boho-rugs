export type Unit = "ft" | "cm";
export type Shape = "rectangle" | "round" | "runner" | "irregular";

export const CM_PER_FT = 30.48;

function inUnit(cm: number, unit: Unit): string {
  return unit === "ft" ? String(Math.round((cm / CM_PER_FT) * 10) / 10) : String(Math.round(cm));
}

export function formatSize(lengthCm: number, widthCm: number, shape: Shape, unit: Unit): string {
  if (shape === "round") return `${inUnit(lengthCm, unit)} ${unit} round`;
  return `${inUnit(lengthCm, unit)} × ${inUnit(widthCm, unit)} ${unit}`;
}

export function formatKes(amount: number | null): string {
  return amount === null ? "Ask for price" : `KES ${amount.toLocaleString("en-US")}`;
}

const MAX_CM = 1000;

export type ParsedLength = { ok: true; cm: number } | { ok: false; message: string };

/** Reads a size typed by a person. Allows two decimals at most, so "1,000" is refused instead of being read as 1. */
export function parseLength(input: string, unit: Unit): ParsedLength {
  const text = input.trim();
  if (!text) return { ok: false, message: "Enter a size." };

  const value = /^\d+([.,]\d{1,2})?$/.test(text) ? Number(text.replace(",", ".")) : 0;
  if (value <= 0) return { ok: false, message: `Enter a number above 0, like ${unit === "ft" ? "5.5" : "160"}.` };

  const cm = Math.round(value * (unit === "ft" ? CM_PER_FT : 1) * 100) / 100;
  if (cm > MAX_CM) return { ok: false, message: `That’s too big. The most is ${inUnit(MAX_CM, unit)} ${unit}.` };
  return { ok: true, cm };
}
