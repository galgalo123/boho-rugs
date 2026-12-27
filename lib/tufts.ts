// Drawings for the little tufted rugs. u and v run -1 to 1 across the rug.

export const INK = 0;
export const WHITE = 1;
export const BLUE = 2;
export const RED = 3;
export const YARNS = ["#0b0b0b", "#f4f4f4", "#1652f0", "#f5222d"];

export type RugDesign = "flower" | "waves";

/** Which yarn goes here, or null off the edge of the rug. */
export function yarnAt(design: RugDesign, u: number, v: number): number | null {
  const angle = Math.atan2(v, u);
  const edge = 0.91 + 0.025 * Math.sin(angle * 5 + 1);
  if (Math.abs(u / edge) ** 5 + Math.abs(v / edge) ** 5 > 1) return null;
  if (design === "waves") {
    if (Math.abs(u) ** 5 + Math.abs(v) ** 5 > 0.36) return BLUE;
    const band = v * 2.2 + 0.28 * Math.sin(u * 4.5);
    return Math.abs(band - Math.round(band)) < 0.13 ? INK : WHITE;
  }
  const r = Math.hypot(u, v);
  const petal = 0.62 + 0.15 * Math.cos(angle * 6 + 0.4);
  if (r < 0.2) return RED;
  if (r < 0.26 || Math.abs(r - petal) < 0.045) return INK;
  return r < petal ? WHITE : BLUE;
}

export const STAINS: [RegExp, string][] = [
  [/mud|dirt|soil/i, "#6b4423"],
  [/oil|grease|butter/i, "#c79a1e"],
  [/tea|coffee|cola/i, "#a5642a"],
  [/pet|urine|accident/i, "#d8c437"],
  [/wine|juice|berry/i, "#8d1746"],
];
export const stainColour = (label: string) => STAINS.find(([words]) => words.test(label))?.[1] ?? "#7a6a58";
