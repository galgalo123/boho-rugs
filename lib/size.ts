export type Unit = "ft" | "cm";
export type Shape = "rectangle" | "round" | "runner" | "irregular";

const CM_PER_FT = 30.48;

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
