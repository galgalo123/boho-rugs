import { CM_PER_FT, type Shape } from "./size";

// What a customer can choose when they sketch a rug on the custom order page.

export const COLOURS = [
  ["Black", "#0b0b0b"],
  ["White", "#f4f4f4"],
  ["Grey", "#8d929c"],
  ["Cream", "#ecdcb9"],
  ["Brown", "#744a2a"],
  ["Red", "#f5222d"],
  ["Pink", "#f58bb5"],
  ["Orange", "#f27a1a"],
  ["Yellow", "#f7c92b"],
  ["Green", "#1f8a4c"],
  ["Blue", "#1652f0"],
  ["Purple", "#7440c4"],
] as const;
export type Colour = (typeof COLOURS)[number][0];
export const MOST_COLOURS = 4;

const ft = (l: number, w: number) => ({ lengthCm: l * CM_PER_FT, widthCm: w * CM_PER_FT });
// Every size here fits the 1.5 × 2 m tufting frame.
export const SHAPES: { shape: Shape; name: string; sizes: { lengthCm: number; widthCm: number }[] }[] = [
  { shape: "rectangle", name: "Rectangle", sizes: [ft(2, 3), ft(3, 5), ft(4, 6)] },
  { shape: "round", name: "Round", sizes: [ft(2, 2), ft(3, 3), ft(4, 4)] },
  { shape: "runner", name: "Runner", sizes: [ft(2, 4), ft(2, 5), ft(2, 6)] },
  { shape: "irregular", name: "Cut to shape", sizes: [ft(2, 3), ft(3, 4), ft(4, 5)] },
];

/** Draws rings of the chosen colours inside the chosen outline. It stands in for the customer's own picture. */
export function sketch(shape: Shape, length: number, width: number, colours: readonly string[]) {
  const tall = width > length ? length / width : 1;
  return (u: number, v: number): string | null => {
    const [x, y] = [u / 0.93, v / 0.93 / tall];
    const angle = Math.atan2(y, x);
    const far = shape === "round" ? Math.hypot(x, y) : shape === "irregular" ? Math.hypot(x, y) / (0.82 + 0.13 * Math.cos(angle * 5 + 0.6) + 0.04 * Math.sin(angle * 3)) : (Math.abs(x) ** 9 + Math.abs(y) ** 9) ** (1 / 9);
    if (far > 1) return null;
    // Rings that follow the outline. The ripple is the same on every side.
    const ring = Math.floor((1 - far) * 5.2 + (far < 0.8 ? 0.4 * Math.cos(angle * 4) : 0));
    return colours[Math.max(0, ring) % colours.length];
  };
}

/** The WhatsApp message, with whatever has been chosen already filled in. */
export function orderMessage({ size = "", shape = "", colours = "" } = {}): string {
  const line = (label: string, value: string) => `${label}:${value && ` ${value}`}`;
  return `Hi Boho Rugs, I’d like a custom rug.

${line("Size (ft or cm)", size)}
${line("Shape", shape)}
${line("Colours", colours)}
Budget (optional):
Needed by (optional):
Delivery area:

My inspiration photos are in the next message.`;
}
