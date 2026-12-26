import { CM_PER_FT, type Shape } from "./size";

export type Box = { lengthCm: number; widthCm: number };
export type Fit = { fits: boolean; coveragePercent: number; gapLengthCm: number; gapWidthCm: number };

const ft = (length: number, width: number): Box => ({ lengthCm: length * CM_PER_FT, widthCm: width * CM_PER_FT });
// Sizes are kept to a hundredth of a cm, so differences smaller than that are only rounding.
const round = (cm: number) => Math.round(cm * 100) / 100 || 0; // Never "-0".

/** The longer side first, the way rooms and rugs are drawn. */
export const longFirst = ({ lengthCm, widthCm }: Box): Box => ({ lengthCm: Math.max(lengthCm, widthCm), widthCm: Math.min(lengthCm, widthCm) });

/** Gaps are per side, with the rug in the middle. The rug is turned when it only fits that way. */
export function fitRug(room: Box, rug: Box, shape: Shape): Fit {
  const gaps = (length: number, width: number) => ({ gapLengthCm: round((room.lengthCm - length) / 2), gapWidthCm: round((room.widthCm - width) / 2) });
  const inside = (g: { gapLengthCm: number; gapWidthCm: number }) => g.gapLengthCm >= 0 && g.gapWidthCm >= 0;

  const straight = gaps(rug.lengthCm, rug.widthCm);
  const turned = gaps(rug.widthCm, rug.lengthCm);
  const chosen = !inside(straight) && inside(turned) ? turned : straight;

  const area = shape === "round" ? Math.PI * (rug.lengthCm / 2) ** 2 : rug.lengthCm * rug.widthCm;
  return { fits: inside(chosen), coveragePercent: Math.round((area / (room.lengthCm * room.widthCm)) * 100), ...chosen };
}

export type RoomKind = "bedroom" | "living" | "dining";

export const ROOMS: Record<RoomKind, { label: string; room: Box; furniture: string }> = {
  bedroom: { label: "Bedroom", room: ft(12, 12), furniture: "a 5 × 6 ft bed" },
  living: { label: "Living room", room: ft(14, 12), furniture: "a 7 ft sofa" },
  dining: { label: "Dining room", room: ft(12, 10), furniture: "a table for six" },
};

export const COMMON_SIZES: { length: number; width: number; goodFor: string }[] = [
  { length: 2, width: 3, goodFor: "Beside a bed, or at a door" },
  { length: 3, width: 5, goodFor: "A small space" },
  { length: 4, width: 6, goodFor: "Under a coffee table" },
  { length: 5, width: 8, goodFor: "A small living room" },
  { length: 6, width: 9, goodFor: "Under a bed" },
  { length: 8, width: 10, goodFor: "A large living or dining room" },
];
