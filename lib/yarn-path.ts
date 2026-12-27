// Works out where the red thread runs on a page, in pixels, from where the content ended up.

export type Side = "left" | "right" | "edge-left" | "edge-right" | "under" | "bow" | "question" | "bag" | "frame" | "bubble" | "heart" | "line" | "end";
export type Stop = { side: Side; left: number; right: number; top: number; bottom: number; pegs?: number[] };
/** The page's width, and where its text column starts and stops. */
export type Frame = { width: number; left: number; right: number; phone: boolean };

type Point = [number, number];
const at = (...points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** Pictures the thread makes on its way. Numbers run 0 to 1 across the box they are drawn in. */
const line = (...corners: Point[]): Point[] =>
  corners.flatMap(([x, y], i): Point[] => {
    if (!i) return [[x, y]];
    const [px, py] = corners[i - 1];
    return [[px + (x - px) / 3, py + (y - py) / 3], [px + ((x - px) * 2) / 3, py + ((y - py) * 2) / 3], [x, y]];
  });

// Where a picture has to double back, it goes over its own thread exactly, so it still looks like one line.
const PICTURES: Record<"bow" | "question" | "bag" | "frame" | "bubble" | "heart", Point[]> = {
  heart: [
    [0.5, 0], [0.5, 0.1], [0.5, 0.16], [0.5, 0.26],
    [0.42, 0.02], [0.02, 0.02], [0.02, 0.36], [0.02, 0.6], [0.32, 0.74], [0.5, 0.92],
    [0.68, 0.74], [0.98, 0.6], [0.98, 0.36], [0.98, 0.02], [0.58, 0.02], [0.5, 0.26],
    [0.42, 0.02], [0.02, 0.02], [0.02, 0.36], [0.02, 0.6], [0.32, 0.74], [0.5, 0.92],
    [0.5, 0.95], [0.5, 0.97], [0.5, 1],
  ],
  bag: [
    ...line([0.05, 0.26], [0.67, 0.26]),
    [0.67, -0.02], [0.33, -0.02], [0.33, 0.26],
    ...line([0.33, 0.26], [0.95, 0.26], [1, 0.95], [0, 0.95], [0.05, 0.26], [0, 0.95], [0, 1]).slice(1),
  ],
  frame: line([0.5, 0], [0.02, 0.27], [0.98, 0.27], [0.5, 0], [0.98, 0.27], [0.98, 0.95], [0.02, 0.95], [0.02, 0.27], [0.02, 0.95], [0.02, 1]),
  bubble: [
    ...line([0.24, 0], [0.09, 0]),
    [0, 0], [0, 0.2], [0, 0.4],
    [0, 0.6], [0, 0.82], [0.09, 0.82],
    ...line([0.09, 0.82], [0.91, 0.82]).slice(1),
    [1, 0.82], [1, 0.6], [1, 0.4],
    [1, 0.2], [1, 0], [0.91, 0],
    ...line([0.91, 0], [0.09, 0]).slice(1),
    [0, 0], [0, 0.2], [0, 0.4],
    [0, 0.6], [0, 0.82], [0.09, 0.82],
    ...line([0.09, 0.82], [0.44, 0.82], [0.5, 1]).slice(1),
  ],
  bow: [
    [0.6, 0], [0.62, 0.2], [0.58, 0.34], [0.5, 0.44],
    [0.36, 0.14], [0.02, 0.02], [0.03, 0.36], [0.04, 0.72], [0.34, 0.56], [0.5, 0.44],
    [0.66, 0.32], [0.96, 0.16], [0.97, 0.5], [0.98, 0.84], [0.64, 0.7], [0.5, 0.44],
    [0.45, 0.34], [0.38, 0.42], [0.42, 0.5], [0.46, 0.58], [0.57, 0.54], [0.55, 0.44],
    [0.52, 0.32], [0.42, 0.4], [0.42, 0.52], [0.42, 0.72], [0.3, 0.78], [0.3, 1],
  ],
  question: [
    [0.02, 0], [0.02, 0.16], [0, 0.4], [0.1, 0.4],
    [0.2, 0.4], [0.12, 0.03], [0.5, 0.03], [0.8, 0.03], [0.92, 0.2], [0.84, 0.36],
    [0.76, 0.52], [0.5, 0.5], [0.5, 0.74],
    [0.5, 0.77], [0.5, 0.78], [0.5, 0.81], [0.6, 0.81], [0.6, 0.93], [0.5, 0.93],
    [0.4, 0.93], [0.4, 0.81], [0.5, 0.81], [0.6, 0.81], [0.6, 0.93], [0.5, 0.93],
    [0.47, 0.93], [0.46, 0.97], [0.46, 1],
  ],
};

export function yarnPath(start: Point, stops: Stop[], frame: Frame): string {
  let [x, y] = start;
  let d = `M${at(start)}`;
  /** Arrives heading straight down, swinging sideways in the space between two blocks. */
  const to = (nx: number, ny: number) => {
    const bend = Math.max(12, (ny - y) * 0.7);
    d += `C${at([x, y + bend], [nx, ny - bend], [nx, ny])}`;
    [x, y] = [nx, ny];
  };
  /** Goes once round, out to the left (-1) or the right (1), and carries on down. */
  const loop = (way: number, rx: number, ry: number) => {
    const c = x + way * rx;
    const far = c + way * rx;
    const k = 0.55;
    const end = y + ry * 1.4;
    d += `C${at([x, y + ry * k], [c - way * rx * k, y + ry], [c, y + ry])}C${at([c + way * rx * k, y + ry], [far, y + ry * k], [far, y])}`;
    d += `C${at([far, y - ry * k], [c + way * rx * k, y - ry], [c, y - ry])}C${at([c - way * rx * 0.8, y - ry], [x, y - ry * 0.1], [x, end])}`;
    y = end;
  };
  let loops = 0;

  for (const stop of stops) {
    const { side, left, right, top, bottom } = stop;
    const [w, h] = [right - left, bottom - top];
    if (side in PICTURES) {
      const points = PICTURES[side as keyof typeof PICTURES].map(([px, py]): Point => [left + px * w, top + py * h]);
      to(...points[0]);
      for (let i = 1; i < points.length; i += 3) d += `C${at(points[i], points[i + 1], points[i + 2])}`;
      [x, y] = points[points.length - 1];
      continue;
    }
    if (side === "line") {
      // A washing line. It sags between the pegs, and runs back the other way for the next row.
      const pegs = [...(stop.pegs ?? [])].sort((a, b) => a - b);
      const margin = frame.phone ? frame.width * 0.028 : Math.max(16, frame.left - 28);
      const fromLeft = x < frame.width / 2;
      const ends = fromLeft ? [margin, frame.width - margin] : [frame.width - margin, margin];
      const row = fromLeft ? pegs : pegs.reverse();
      const turn = Math.sign(ends[1] - ends[0]) * 26;
      to(ends[0], top - 26);
      d += `C${at([x, top - 8], [x + turn * 0.4, top], [x + turn, top])}`;
      x += turn;
      for (const next of [...row, ends[1] - turn]) {
        const sag = Math.min(26, Math.abs(next - x) * 0.07);
        d += `C${at([x + (next - x) * 0.3, top + sag], [x + (next - x) * 0.7, top + sag], [next, top])}`;
        x = next;
      }
      d += `C${at([ends[1] - turn * 0.4, top], [ends[1], top + 8], [ends[1], top + 26])}`;
      [x, y] = [ends[1], top + 26];
      to(x, bottom);
      continue;
    }
    if (side === "under") {
      // Out of sight behind something solid, and out the other side.
      to(left + w * 0.7, top + 20);
      to(left + w * 0.25, bottom);
      continue;
    }
    if (side === "end") {
      const beside = right + (frame.phone ? 34 : 70);
      // On a very narrow phone there is no room beside it, so the ball stops in the margin.
      to(beside <= frame.width - 30 ? beside : frame.width - (frame.phone ? frame.width * 0.028 : 30), (top + bottom) / 2);
      continue;
    }
    const onLeft = side.endsWith("left");
    const room = onLeft ? left - frame.left : frame.right - right;
    if (frame.phone || side.startsWith("edge") || room < 160) {
      // A phone keeps the thread in the thin margin, clear of the words.
      const margin = frame.phone ? frame.width * 0.028 : Math.max(16, frame.left - 28);
      const nx = onLeft ? margin : frame.width - margin;
      to(nx, top);
      to(nx, bottom);
      continue;
    }
    const middle = onLeft ? frame.left + room / 2 : frame.right - room / 2;
    // Loops differ in size and direction, as they would if you dropped the yarn.
    const way = loops % 2 ? 1 : -1;
    const size = [1, 0.72, 1.2][loops++ % 3];
    const rx = Math.min(90, room / 4.5) * size;
    const ry = Math.min(68, h / 3.6) * size;
    const nx = middle - way * rx;
    // Starts across before the block above ends and arrives after this one begins, so it swings wide.
    to(nx, top + Math.min(40, h * 0.25, (top - y) * 0.3));
    const turns = h > 420 ? [0.3, 0.68] : [0.5];
    turns.forEach((part, i) => {
      if (i) to(middle + way * rx, top + h * part);
      else if (top + h * part > y) to(nx, top + h * part);
      loop(i ? -way : way, rx, ry);
    });
    if (bottom - 40 > y) to(x, bottom - 40);
  }
  return d;
}
