import type { RugInput, Status } from "./rugs";
import type { Settings } from "./settings";
import { CM_PER_FT, parseLength, type Shape, type Unit } from "./size";
import { internationalNumber, isWhatsappNumber, mpesaNumber } from "./whatsapp";

// Shared by the admin forms (in the browser) and the actions that save them (on the server).

export const SHAPE_LABELS: Record<Shape, string> = { rectangle: "Rectangle", round: "Round", runner: "Runner (long and narrow)", irregular: "Cut to shape" };
export const STATUS_LABELS: Record<Status, string> = { for_sale: "For sale", reserved: "Reserved", past_work: "Past work", hidden: "Hidden" };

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

const MAX_WORDS = 120;
const NEED_MPESA = "Enter a Safaricom number, like 0712 345 678.";

function readWords(form: FormData, key: string, missing: string): { value: string; error?: string } {
  const value = text(form, key);
  return { value, error: !value ? missing : value.length > MAX_WORDS ? `Keep this under ${MAX_WORDS} letters.` : undefined };
}

/** Leaves out the boxes with nothing to fix. */
const onlyErrors = <Field extends string>(all: Record<Field, string | undefined>) => Object.fromEntries(Object.entries(all).filter(([, error]) => error)) as Errors<Field>;

export type CheckoutField = "customerName" | "phone" | "area";
export type OrderField = CheckoutField | "title" | "price" | "delivery";
type CustomerInput = { customerName: string; customerPhone: string; area: string };
type Read<Input, Field extends string> = { ok: true; input: Input } | { ok: false; errors: Errors<Field> };

export function readCheckoutForm(form: FormData): Read<CustomerInput, CheckoutField> {
  const name = readWords(form, "customerName", "Enter your name.");
  const area = readWords(form, "area", "Tell us where to deliver.");
  const customerPhone = mpesaNumber(text(form, "phone"));
  const errors = onlyErrors({ customerName: name.error, phone: customerPhone ? undefined : NEED_MPESA, area: area.error });
  if (!customerPhone || Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, input: { customerName: name.value, customerPhone, area: area.value } };
}

export function readPayPhone(form: FormData): { ok: true; phone: string } | { ok: false; errors: Errors<"phone"> } {
  const phone = mpesaNumber(text(form, "phone"));
  return phone ? { ok: true, phone } : { ok: false, errors: { phone: NEED_MPESA } };
}

/** Whole shillings or 0. Null when left empty, undefined when it cannot be read. */
export const readFee = (input: string) => (/^0+$/.test(input.trim()) ? 0 : readPrice(input.trim()));
export const FEE_PROBLEM = "Enter whole shillings, like 500, or 0 for free delivery.";

export function readOrderForm(form: FormData): Read<CustomerInput & { title: string; priceKes: number; deliveryKes: number | null }, OrderField> {
  const title = readWords(form, "title", "Say what the rug is.");
  const name = readWords(form, "customerName", "Enter the customer’s name.");
  const area = readWords(form, "area", "Enter where it’s going.");
  const phone = text(form, "phone");
  const priceKes = readPrice(text(form, "price"));
  const deliveryKes = readFee(text(form, "delivery"));
  const errors = onlyErrors({
    title: title.error,
    customerName: name.error,
    phone: isWhatsappNumber(phone) ? undefined : "Enter their full WhatsApp number, like 0712 345 678.",
    area: area.error,
    price: priceKes ? undefined : "Enter the agreed price in whole shillings, like 12,000.",
    delivery: deliveryKes === undefined ? FEE_PROBLEM : undefined,
  });
  if (!priceKes || deliveryKes === undefined || Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, input: { title: title.value, customerName: name.value, customerPhone: internationalNumber(phone), area: area.value, priceKes, deliveryKes } };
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
