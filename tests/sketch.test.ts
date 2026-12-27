import { describe, expect, test } from "vitest";
import { COLOURS, orderMessage, SHAPES, sketch } from "@/lib/sketch";

describe("sketching a custom rug", () => {
  test("every size offered fits the 1.5 × 2 m frame", () => {
    for (const { sizes } of SHAPES)
      for (const { lengthCm, widthCm } of sizes) {
        expect(Math.min(lengthCm, widthCm)).toBeLessThanOrEqual(150);
        expect(Math.max(lengthCm, widthCm)).toBeLessThanOrEqual(200);
      }
  });

  test("uses every chosen colour, and stops at the edge", () => {
    const four = COLOURS.slice(0, 4).map(([, code]) => code);
    for (const { shape, sizes } of SHAPES) {
      const at = sketch(shape, sizes[1].lengthCm, sizes[1].widthCm, four);
      const seen = new Set<string | null>();
      for (let u = -1; u <= 1; u += 0.05) for (let v = -1; v <= 1; v += 0.05) seen.add(at(u, v));
      expect(seen).toEqual(new Set([null, ...four]));
    }
  });

  test("the message has gaps until something is chosen", () => {
    expect(orderMessage()).toContain("Shape:\nColours:\n");
    expect(orderMessage({ shape: "Round" })).toContain("Shape: Round\nColours:\n");
  });
});
