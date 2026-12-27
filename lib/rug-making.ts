// Reads the mockup drawing for the About page, and matches its demonstrations to the owner's headings.

/** How many squares across a mockup is. */
export const GRID = 360;
/** No yarn here, only the cloth. */
export const BARE = 255;

/** `map` says which yarn goes in each square, row by row. Yarns run from most used to least. */
export type Mockup = { map: Uint8Array; yarns: string[] };

const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
export const fromHex = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Counts squares of each yarn, puts the most used first and drops any that are not used. */
function tidy(map: Uint8Array, yarns: string[]): Mockup {
  const used = yarns.map(() => 0);
  for (const yarn of map) if (yarn !== BARE) used[yarn]++;
  const order = yarns.map((_, i) => i).filter((i) => used[i]).sort((a, b) => used[b] - used[a]);
  return { map: map.map((yarn) => (yarn === BARE ? BARE : order.indexOf(yarn))), yarns: order.map((i) => yarns[i]) };
}

/** A drawing that already uses a few flat colours keeps them exactly. See-through parts are bare cloth. */
export function readDrawing(pixels: Uint8ClampedArray): Mockup {
  const yarns: string[] = [];
  const found: number[] = [];
  const map = new Uint8Array(pixels.length / 4).fill(BARE);
  for (let i = 0; i < map.length; i++) {
    if (pixels[i * 4 + 3] < 128) continue;
    const [r, g, b] = [pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]];
    const colour = r * 65536 + g * 256 + b;
    let yarn = found.indexOf(colour);
    if (yarn < 0) {
      yarn = found.push(colour) - 1;
      yarns.push(toHex([r, g, b]));
    }
    map[i] = yarn;
  }
  return tidy(map, yarns);
}

/** The outside edge of the biggest piece, as points in order, 0 to 1 across the frame. */
export function rugEdge({ map }: Mockup, size = GRID): [number, number][] {
  // Find the biggest joined-up piece first.
  const piece = new Int32Array(map.length).fill(-1);
  let biggest = { start: -1, squares: 0 };
  for (let i = 0; i < map.length; i++) {
    if (map[i] === BARE || piece[i] >= 0) continue;
    const queue = [i];
    piece[i] = i;
    for (let at = 0; at < queue.length; at++) {
      const here = queue[at];
      const x = here % size;
      for (const next of [x > 0 ? here - 1 : -1, x < size - 1 ? here + 1 : -1, here - size, here + size]) {
        if (next < 0 || next >= map.length || map[next] === BARE || piece[next] >= 0) continue;
        piece[next] = i;
        queue.push(next);
      }
    }
    if (queue.length > biggest.squares) biggest = { start: i, squares: queue.length };
  }
  if (biggest.start < 0) return [];

  // Walk along the sides of its squares with the rug always on the right.
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && piece[y * size + x] === biggest.start;
  const from = [biggest.start % size, Math.floor(biggest.start / size)];
  let [x, y] = from;
  let [dx, dy] = [1, 0];
  const corners: [number, number][] = [];
  do {
    corners.push([x, y]);
    [x, y] = [x + dx, y + dy];
    // The squares ahead, to the left and right of the way we are going.
    const left = inside(x + (dx + dy - 1) / 2, y + (dy - dx - 1) / 2);
    const right = inside(x + (dx - dy - 1) / 2, y + (dy + dx - 1) / 2);
    if (left && right) [dx, dy] = [dy, -dx];
    else if (!right) [dx, dy] = [-dy, dx];
  } while (x !== from[0] || y !== from[1]);

  // Average neighbouring corners, so the steps become a smooth line.
  const reach = 6;
  return corners.map((_, i) => {
    let [sx, sy] = [0, 0];
    for (let k = -reach; k <= reach; k++) {
      const c = corners[(i + k + corners.length) % corners.length];
      sx += c[0];
      sy += c[1];
    }
    return [sx / (reach * 2 + 1) / size, sy / (reach * 2 + 1) / size];
  });
}

export type StepName = "idea" | "mockup" | "yarn" | "outline" | "tufting" | "glue" | "cutting" | "backing" | "trimming" | "done";
const STEPS: [StepName, RegExp][] = [
  ["mockup", /mock/i], ["yarn", /yarn/i], ["outline", /project|outlin|trac/i], ["glue", /glu/i], ["cutting", /cut/i], ["backing", /backing/i],
  ["trimming", /shav|carv/i], ["tufting", /tuft/i], ["done", /check|deliver|floor/i], ["idea", /idea|picture|design/i],
];

/** Which demonstration goes with each heading. The owner's words decide, and each one is shown once. */
export function stepsFor(titles: string[]): (StepName | null)[] {
  const taken = new Set<StepName>();
  return titles.map((title) => {
    const found = STEPS.find(([name, words]) => !taken.has(name) && words.test(title))?.[0] ?? null;
    if (found) taken.add(found);
    return found;
  });
}
