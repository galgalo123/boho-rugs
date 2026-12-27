import type { OrderKind, Stage } from "@/lib/order-rules";

const STEPS: Stage[] = ["paid", "packed", "sent", "delivered"];

/** How far an order has come, as knots along the red thread. */
export function OrderThread({ kind, stage }: { kind: OrderKind; stage: Stage }) {
  const at = STEPS.indexOf(stage);
  const labels = [kind === "custom" ? "Making" : "Paid", "Packed", "Sent", "Delivered"];
  return (
    <ol aria-label="Progress" className="relative grid grid-cols-4 text-center">
      <li aria-hidden className="absolute inset-x-[12.5%] top-3 h-2 rounded-full bg-rule">
        <span className="block h-full rounded-full bg-yarn" style={{ width: `${(Math.max(0, at) / 3) * 100}%` }} />
      </li>
      {labels.map((label, i) => (
        <li key={label} aria-current={i === at ? "step" : undefined} className="relative">
          <span aria-hidden className={`mx-auto block size-8 rounded-full border-[6px] ${i <= at ? "border-yarn" : "border-rule"} ${i < at || at === 3 ? "bg-yarn" : "bg-paper"}`} />
          <span className={`mt-2 block text-[0.95rem] leading-tight ${i === at ? "font-bold" : "text-soft"}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
