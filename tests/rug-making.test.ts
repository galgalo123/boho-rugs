import { describe, expect, test } from "vitest";
import { DRAFTS, sections } from "@/lib/content";
import { BARE, readDrawing, rugEdge, stepsFor } from "@/lib/rug-making";

const paint = (size: number, colour: (x: number, y: number) => number[]) => {
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) pixels.set(colour(x, y), (y * size + x) * 4);
  return pixels;
};
const [RED, BLUE, CLEAR] = [[214, 31, 44, 255], [34, 86, 216, 255], [0, 0, 0, 0]];

describe("reading the mockup", () => {
  test("a drawing keeps its colours, most used first, and see-through parts stay bare", () => {
    const mockup = readDrawing(paint(10, (x, y) => (y === 0 ? CLEAR : x < 3 ? RED : BLUE)));
    expect(mockup.yarns).toEqual(["#2256d8", "#d61f2c"]);
    expect(mockup.map[0]).toBe(BARE);
  });

  test("the edge goes once round the biggest piece", () => {
    const size = 20;
    const { map, yarns } = readDrawing(paint(size, (x, y) => ((x >= 5 && x < 15 && y >= 5 && y < 15) || (x < 2 && y < 2) ? RED : CLEAR)));
    const line = rugEdge({ map, yarns }, size);
    expect(line).toHaveLength(40);
    for (const [x, y] of line) expect(Math.min(x, y)).toBeGreaterThanOrEqual(0.25);
    expect(rugEdge({ map: map.fill(BARE), yarns }, size)).toEqual([]);
  });
});

test("every step in our own words has its own demonstration, and new headings go without", () => {
  const titles = sections(DRAFTS.about).sections.map((s) => s.title);
  expect(stepsFor(titles)).toEqual(["idea", "mockup", "yarn", "outline", "tufting", "glue", "cutting", "backing", "trimming", "done"]);
  expect(stepsFor(["Our story", "Tufting", "More tufting"])).toEqual([null, "tufting", null]);
});
