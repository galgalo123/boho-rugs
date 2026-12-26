import { describe, expect, test } from "vitest";
import { formatKes, formatSize, parseLength } from "../lib/size";

describe("parseLength", () => {
  test("turns feet into centimetres", () => {
    expect(parseLength("5", "ft")).toEqual({ ok: true, cm: 152.4 });
  });

  test("accepts a point or a comma as the decimal mark", () => {
    expect(parseLength("5.5", "ft")).toEqual({ ok: true, cm: 167.64 });
    expect(parseLength("5,5", "ft")).toEqual({ ok: true, cm: 167.64 });
  });

  test("keeps centimetres as typed and ignores spaces around them", () => {
    expect(parseLength(" 160 ", "cm")).toEqual({ ok: true, cm: 160 });
  });

  test("asks for a size when the box is empty", () => {
    expect(parseLength("  ", "cm")).toEqual({ ok: false, message: "Enter a size." });
  });

  test.each(["0", "-2", "abc", "5 6"])("refuses %j", (input) => {
    expect(parseLength(input, "cm")).toEqual({ ok: false, message: "Enter a number above 0, like 160." });
  });

  test("gives an example in the unit being used", () => {
    expect(parseLength("abc", "ft")).toEqual({ ok: false, message: "Enter a number above 0, like 5.5." });
  });

  test("does not read 1,000 as 1", () => {
    expect(parseLength("1,000", "cm").ok).toBe(false);
  });

  test("allows up to 1000 cm and says so in the unit being used", () => {
    expect(parseLength("1000", "cm")).toEqual({ ok: true, cm: 1000 });
    expect(parseLength("2000", "cm")).toEqual({ ok: false, message: "That’s too big. The most is 1000 cm." });
    expect(parseLength("40", "ft")).toEqual({ ok: false, message: "That’s too big. The most is 32.8 ft." });
  });
});

describe("formatSize", () => {
  test("shows whole feet without decimals", () => {
    expect(formatSize(152.4, 243.84, "rectangle", "ft")).toBe("5 × 8 ft");
  });

  test("shows other sizes in feet to one decimal", () => {
    expect(formatSize(160, 230, "rectangle", "ft")).toBe("5.2 × 7.5 ft");
  });

  test("shows one measurement for a round rug", () => {
    expect(formatSize(150, 150, "round", "cm")).toBe("150 cm round");
  });
});

describe("formatKes", () => {
  test("shows whole shillings with a comma", () => {
    expect(formatKes(12000)).toBe("KES 12,000");
  });

  test("invites a question when there is no price", () => {
    expect(formatKes(null)).toBe("Ask for price");
  });
});
