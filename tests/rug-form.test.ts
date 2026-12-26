import { describe, expect, test } from "vitest";
import { editableSize, readRugForm, readSettingsForm } from "@/lib/forms";

const filled = { name: " Sunset ", description: " Warm ", price: "12,000", unit: "ft", length: "5", width: "8", shape: "rectangle", status: "for_sale", featured: "on" };
const form = (over: Record<string, string | undefined> = {}) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...filled, ...over })) if (value !== undefined) data.set(key, value);
  return data;
};
const errors = (over: Record<string, string | undefined>) => {
  const result = readRugForm(form(over));
  return result.ok ? {} : result.errors;
};
const input = (over: Record<string, string | undefined> = {}) => {
  const result = readRugForm(form(over));
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.input;
};

describe("the rug form", () => {
  test("reads a filled-in form", () => {
    expect(input()).toEqual({ name: "Sunset", description: "Warm", priceKes: 12000, lengthCm: 152.4, widthCm: 243.84, shape: "rectangle", status: "for_sale", featured: true });
  });

  test("an unticked box means not on the home page", () => {
    expect(input({ featured: undefined }).featured).toBe(false);
  });

  test.each([["12000", 12000], ["KES 12,000", 12000], ["Ksh 1,250,000", 1250000], ["12 000", 12000], ["12,000/=", 12000], ["", null]])("understands the price %j", (price, expected) => {
    expect(input({ price }).priceKes).toBe(expected);
  });

  test.each(["12.5", "12,5", "0", "-5", "abc", "12k", "99999999999"])("explains the price %j instead of guessing", (price) => {
    expect(errors({ price })).toEqual({ price: expect.stringContaining("whole shillings") });
  });

  test("reads sizes in cm and with a comma", () => {
    expect(input({ unit: "cm", length: "160", width: "230,5" })).toMatchObject({ lengthCm: 160, widthCm: 230.5 });
  });

  test("a round rug needs one measurement only", () => {
    expect(input({ shape: "round", length: "3", width: undefined })).toMatchObject({ lengthCm: 91.44, widthCm: 91.44 });
  });

  test("points at each field that needs fixing", () => {
    expect(errors({ width: "" })).toEqual({ width: "Enter a size." });
    expect(errors({ name: "  ", length: "0" })).toEqual({ name: "Give the rug a name.", length: "Enter a number above 0, like 5.5." });
    expect(errors({ name: "x".repeat(81) })).toEqual({ name: "Keep the name under 80 letters." });
  });

  test("refuses choices that are not on the form", () => {
    expect(errors({ shape: "blob" })).toHaveProperty("shape");
    expect(errors({ status: "sold" })).toHaveProperty("status");
  });
});

describe("showing a saved size for editing", () => {
  test("uses feet when that is exact and cm when it is not, so saving again never changes the size", () => {
    expect(editableSize(152.4, 243.84)).toEqual({ unit: "ft", length: "5", width: "8" });
    expect(editableSize(167.64, 79.25)).toEqual({ unit: "ft", length: "5.5", width: "2.6" });
    expect(editableSize(79.248, 170.688)).toEqual({ unit: "ft", length: "2.6", width: "5.6" });
    expect(editableSize(100.123, 230)).toEqual({ unit: "cm", length: "100.12", width: "230" });
    expect(editableSize(160, 230)).toEqual({ unit: "cm", length: "160", width: "230" });
  });
});

describe("the settings form", () => {
  const settings = (whatsappNumber: string) => {
    const data = new FormData();
    for (const [key, value] of Object.entries({ whatsappNumber, about: " Hi ", care: "", faq: "", policies: "" })) data.set(key, value);
    return readSettingsForm(data);
  };

  test("accepts Kenyan and international numbers", () => {
    expect(settings("0110 671 507")).toEqual({ ok: true, settings: { whatsappNumber: "0110 671 507", about: "Hi", care: "", faq: "", policies: "" } });
    expect(settings("+44 7700 900123").ok).toBe(true);
  });

  test.each(["", "12345", "call me", "0110 671 50"])("refuses %j, because customers could not reach the owner", (number) => {
    expect(settings(number)).toEqual({ ok: false, errors: { whatsappNumber: expect.stringContaining("WhatsApp number") } });
  });
});
