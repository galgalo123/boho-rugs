import type { RugInput, Status } from "./rugs";
import type { Settings } from "./settings";
import { parseLength, type Shape, type Unit } from "./size";
import { isWhatsappNumber } from "./whatsapp";

// Shared by the admin forms (in the browser) and the actions that save them (on the server).

export const SHAPE_LABELS: Record<Shape, string> = { rectangle: "Rectangle", round: "Round", runner: "Runner (long and narrow)", irregular: "Cut to shape" };
export const STATUS_LABELS: Record<Status, string> = { for_sale: "For sale", reserved: "Reserved", past_work: "Past work", hidden: "Hidden" };

const CM_PER_FT = 30.48;
const MAX_NAME = 80;
const MAX_PRICE = 10_000_000;

export type Errors<Field extends string> = Partial<Record<Field, string>>;
export type RugField = "name" | "price" | "length" | "width" | "shape" | "status";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const isOneOf = <T extends string>(labels: Record<T, string>, value: string): value is T => Object.hasOwn(labels, value);

function readPrice(input: string): number | null | undefined {
  if (!input) return null;
  const digits = input.replace(/^(kes|kshs?\.?)\s*/i, "").replace(/\s*\/[=-]$/, "");
  if (!/^\d+$|^\d{1,3}([, ]\d{3})+$/.test(digits)) return undefined;
  const price = Number(digits.replace(/[, ]/g, ""));
  return price > 0 && price <= MAX_PRICE ? price : undefined;
}

export function readRugForm(form: FormData): { ok: true; input: RugInput } | { ok: false; errors: Errors<RugField> } {
  const errors: Errors<RugField> = {};

  const name = text(form, "name");
  if (!name) errors.name = "Give the rug a name.";
  else if (name.length > MAX_NAME) errors.name = `Keep the name under ${MAX_NAME} letters.`;

  const priceKes = readPrice(text(form, "price"));
  if (priceKes === undefined) errors.price = "Enter whole shillings, like 12,000, or leave it empty.";

  const shape = text(form, "shape");
  const status = text(form, "status");
  if (!isOneOf(SHAPE_LABELS, shape)) errors.shape = "Choose a shape.";
  if (!isOneOf(STATUS_LABELS, status)) errors.status = "Choose where it shows.";

  const unit: Unit = text(form, "unit") === "cm" ? "cm" : "ft";
  const length = parseLength(text(form, "length"), unit);
  const width = shape === "round" ? length : parseLength(text(form, "width"), unit);
  if (!length.ok) errors.length = length.message;
  if (!width.ok && shape !== "round") errors.width = width.message;

  if (priceKes === undefined || !isOneOf(SHAPE_LABELS, shape) || !isOneOf(STATUS_LABELS, status) || !length.ok || !width.ok || errors.name) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    input: { name, description: text(form, "description"), priceKes, lengthCm: length.cm, widthCm: width.cm, shape, status, featured: form.get("featured") === "on" },
  };
}

/** Two decimals at most, the same as the form accepts. */
const round = (value: number) => Math.round(value * 100) / 100;

export const inUnit = (cm: number, unit: Unit) => String(round(unit === "cm" ? cm : cm / CM_PER_FT));

/** Feet when they give back the saved size, otherwise cm. */
export function editableSize(lengthCm: number, widthCm: number): { unit: Unit; length: string; width: string } {
  const exact = (cm: number) => {
    const back = parseLength(inUnit(cm, "ft"), "ft");
    return back.ok && back.cm === round(cm);
  };
  const unit = exact(lengthCm) && exact(widthCm) ? "ft" : "cm";
  return { unit, length: inUnit(lengthCm, unit), width: inUnit(widthCm, unit) };
}

/** Changes a typed size to the other unit. Anything that is not a size yet is left as typed. */
export function convertTyped(typed: string, from: Unit, to: Unit): string {
  const size = parseLength(typed, from);
  return size.ok ? inUnit(size.cm, to) : typed;
}

export function readSettingsForm(form: FormData): { ok: true; settings: Settings } | { ok: false; errors: Errors<"whatsappNumber"> } {
  const whatsappNumber = text(form, "whatsappNumber");
  if (!isWhatsappNumber(whatsappNumber)) return { ok: false, errors: { whatsappNumber: "Enter a full WhatsApp number, like 0712 345 678." } };
  return { ok: true, settings: { whatsappNumber, about: text(form, "about"), care: text(form, "care"), faq: text(form, "faq"), policies: text(form, "policies") } };
}
