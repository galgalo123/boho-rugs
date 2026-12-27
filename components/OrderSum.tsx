import { dueNow, paidKes, totalKes, type Order } from "@/lib/order-rules";
import { formatKes } from "@/lib/size";

/** The price, delivery and payments of an order, set out as a sum. */
export function OrderSum({ order }: { order: Order }) {
  const paid = paidKes(order);
  const left = Math.max(0, totalKes(order) - paid);
  const rows: [string, string][] = [
    ["Rug", formatKes(order.priceKes)],
    ["Delivery", order.deliveryKes === null ? "To be agreed" : order.deliveryKes === 0 ? "Free" : formatKes(order.deliveryKes)],
    ["Paid so far", formatKes(paid)],
  ];
  return (
    <dl className="text-lg">
      {rows.map(([what, amount]) => (
        <div key={what} className="flex items-baseline justify-between gap-6 border-b border-rule py-3">
          <dt>{what}</dt>
          <dd className="whitespace-nowrap font-bold tabular-nums">{amount}</dd>
        </div>
      ))}
      {order.stage !== "cancelled" && (
        <div className="flex items-baseline justify-between gap-6 pt-4 font-display text-2xl font-extrabold leading-tight tracking-tight">
          <dt>{dueNow(order) || left === 0 ? "Left to pay" : "Left for delivery day"}</dt>
          <dd className="whitespace-nowrap tabular-nums">{formatKes(left)}</dd>
        </div>
      )}
    </dl>
  );
}
