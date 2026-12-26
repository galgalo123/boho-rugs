import type { ReactNode } from "react";
import { longFirst, type Box, type RoomKind } from "@/lib/room";
import { CM_PER_FT, formatSize, type Shape, type Unit } from "@/lib/size";

const FT = CM_PER_FT;
const LABEL = 9; // Space for the room's measurements, as a percentage of its longer side.

function Furniture({ kind, w, h }: { kind: RoomKind; w: number; h: number }) {
  const cx = w / 2;
  const cy = h / 2;
  const box = (x: number, y: number, width: number, height: number, key?: string) => <rect key={key} x={x} y={y} width={width} height={height} rx={8} />;
  // Furniture that is too big for a small room is left out.
  let shapes: ReactNode = null;
  if (kind === "bedroom" && w >= 5 * FT && h >= 6 * FT) {
    const left = cx - 2.5 * FT;
    shapes = (
      <>
        {box(left, 4, 5 * FT, 6 * FT)}
        {box(left + 10, 14, 2.2 * FT, 1.2 * FT)}
        {box(cx + 2.5 * FT - 10 - 2.2 * FT, 14, 2.2 * FT, 1.2 * FT)}
        <path d={`M${left} ${2.2 * FT}h${5 * FT}`} />
      </>
    );
  } else if (kind === "living" && w >= 7 * FT && h >= 3 * FT) {
    const left = cx - 3.5 * FT;
    shapes = (
      <>
        {box(left, 4, 7 * FT, 3 * FT)}
        {box(left + 0.6 * FT, 4 + 0.8 * FT, 2.9 * FT, 2.2 * FT)}
        {box(cx, 4 + 0.8 * FT, 2.9 * FT, 2.2 * FT)}
      </>
    );
  } else if (kind === "dining" && w >= 6 * FT && h >= 6 * FT) {
    shapes = (
      <>
        {[-2.1, -0.65, 0.8].flatMap((x) => [-2.6, 1.3].map((y) => box(cx + x * FT, cy + y * FT, 1.3 * FT, 1.3 * FT, `${x},${y}`)))}
        {box(cx - 3 * FT, cy - 1.5 * FT, 6 * FT, 3 * FT)}
      </>
    );
  }
  return (
    <g fill="var(--color-paper)" fillOpacity={0.88} stroke="var(--color-ink)" strokeWidth={5}>
      {shapes}
    </g>
  );
}

/** A room from above with the rug in the middle, everything to scale. */
export function RoomView({ kind, room, rug, shape, unit, className }: { kind: RoomKind; room: Box; rug: Box; shape: Shape; unit: Unit; className?: string }) {
  const { lengthCm: w, widthCm: h } = longFirst(room);
  const { lengthCm: rw, widthCm: rh } = longFirst(rug);
  const margin = (w * LABEL) / 100;
  const text = { fontSize: w / 22, fontWeight: 700, textAnchor: "middle" as const, fill: "var(--color-ink)" };
  const measure = (cm: number) => formatSize(cm, cm, "round", unit).replace(" round", "");

  return (
    <svg viewBox={`${-margin} ${-margin} ${w + margin * 1.4} ${h + margin * 1.4}`} aria-hidden className={className}>
      <text x={w / 2} y={-margin * 0.35} {...text}>
        {measure(w)}
      </text>
      <text x={0} y={0} transform={`translate(${-margin * 0.35} ${h / 2}) rotate(-90)`} {...text}>
        {measure(h)}
      </text>
      <rect width={w} height={h} fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth={8} />
      {shape === "round" ? (
        <circle cx={w / 2} cy={h / 2} r={rw / 2} fill="var(--color-blue)" />
      ) : (
        <rect x={(w - rw) / 2} y={(h - rh) / 2} width={rw} height={rh} rx={shape === "irregular" ? rh * 0.35 : 5} fill="var(--color-blue)" />
      )}
      <Furniture kind={kind} w={w} h={h} />
    </svg>
  );
}
