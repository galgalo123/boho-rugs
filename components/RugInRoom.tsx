import type { Shape } from "@/lib/size";

/** A 12 × 12 ft bedroom from above with the rug drawn at its true relative size. */
export function RugInRoom({ lengthCm, widthCm, shape, className = "", bed = true }: { lengthCm: number; widthCm: number; shape: Shape; className?: string; bed?: boolean }) {
  const room = 365.76;
  const w = Math.max(lengthCm, widthCm);
  const h = Math.min(lengthCm, widthCm);
  const cy = bed ? 235 : room / 2;
  return (
    <svg viewBox={`-5 -5 ${room + 10} ${room + 10}`} aria-hidden className={className}>
      <rect width={room} height={room} fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth={8} />
      {shape === "round" ? <circle cx={room / 2} cy={cy} r={w / 2} fill="var(--color-blue)" /> : <rect x={(room - w) / 2} y={cy - h / 2} width={w} height={h} rx={shape === "irregular" ? h * 0.35 : 5} fill="var(--color-blue)" />}
      {bed && (
        <g stroke="var(--color-ink)" strokeWidth={5} fill="var(--color-paper)">
          <rect x={room / 2 - 76} y={6} width={152} height={190} rx={8} />
          <rect x={room / 2 - 64} y={18} width={56} height={36} rx={8} />
          <rect x={room / 2 + 8} y={18} width={56} height={36} rx={8} />
          <path d={`M${room / 2 - 76} 76H${room / 2 + 76}`} />
        </g>
      )}
    </svg>
  );
}
