import { describe, expect, test } from "vitest";
import { BIGGEST, COMMON_SIZES, fitRug, longFirst } from "@/lib/room";

describe("fitting a rug in a room", () => {
  test("a rectangle, centred", () => {
    expect(fitRug({ lengthCm: 400, widthCm: 300 }, { lengthCm: 200, widthCm: 150 }, "rectangle")).toEqual({ fits: true, coveragePercent: 25, gapLengthCm: 100, gapWidthCm: 75 });
  });

  test("a round rug covers less than the square around it", () => {
    expect(fitRug({ lengthCm: 400, widthCm: 400 }, { lengthCm: 200, widthCm: 200 }, "round").coveragePercent).toBe(20);
  });

  test("a rug longer than the room does not fit", () => {
    expect(fitRug({ lengthCm: 200, widthCm: 200 }, { lengthCm: 240, widthCm: 150 }, "rectangle").fits).toBe(false);
  });

  test("a rug that only fits turned around fits, with the gaps of the turned rug", () => {
    expect(fitRug({ lengthCm: 150, widthCm: 300 }, { lengthCm: 240, widthCm: 120 }, "rectangle")).toEqual({ fits: true, coveragePercent: 64, gapLengthCm: 15, gapWidthCm: 30 });
  });

  test("a rug exactly as big as the room fits, even when feet turn into long decimals", () => {
    const room = { lengthCm: 12.1 * 30.48, widthCm: 10 * 30.48 };
    expect(fitRug(room, { lengthCm: 368.81, widthCm: 304.8 }, "rectangle")).toEqual({ fits: true, coveragePercent: 100, gapLengthCm: 0, gapWidthCm: 0 });
  });

  test("puts the longer side first", () => {
    expect(longFirst({ lengthCm: 150, widthCm: 240 })).toEqual({ lengthCm: 240, widthCm: 150 });
  });
});

test("every size we suggest is one we can make", () => {
  const most = longFirst(BIGGEST);
  for (const { length, width } of COMMON_SIZES) {
    const rug = longFirst({ lengthCm: length * 30.48, widthCm: width * 30.48 });
    expect(rug.lengthCm).toBeLessThanOrEqual(most.lengthCm);
    expect(rug.widthCm).toBeLessThanOrEqual(most.widthCm);
  }
});
