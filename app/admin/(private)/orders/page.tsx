import type { Metadata } from "next";
import Link from "next/link";
import { requireOwner } from "@/lib/auth";
import { isLapsed, moneyLine, orderName, type Order, type Stage } from "@/lib/order-rules";
import { listOrders } from "@/lib/orders";

export const metadata: Metadata = { title: "Orders" };

const TABS: [Stage, string, string][] = [
  ["waiting", "Not paid", "Nobody has a payment to finish."],
  ["paid", "Paid", "New paid orders show here, ready for you to make or pack."],
  ["packed", "Packed", "No rugs are packed and waiting to go."],
  ["sent", "Sent", "No rugs are on their way."],
  ["delivered", "Delivered", "Finished orders show here."],
  ["cancelled", "Closed", "Cancelled orders and checkouts nobody finished show here."],
];

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireOwner();
  const { show } = await searchParams;
  const all = await listOrders();
  const now = new Date();
  /** A checkout nobody finished is over, unless its money still arrives. */
  const tabOf = (order: Order): Stage => (isLapsed(order, now) ? "cancelled" : order.stage);
  const count = (stage: Stage) => all.filter((order) => tabOf(order) === stage).length;
  // Opens on the first tab that has something to do.
  const busiest = (["paid", "packed", "sent", "waiting"] as const).find(count) ?? "paid";
  const [stage, , empty] = TABS.find(([s]) => s === show) ?? TABS.find(([s]) => s === busiest)!;
  const shown = all.filter((order) => tabOf(order) === stage);
  const problems = all.filter((order) => order.problem);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl md:text-5xl">Orders</h1>
        <Link href="/admin/orders/new" className="btn bg-blue text-paper hover:bg-blue-deep">
          New custom order
        </Link>
      </div>

      {problems.length > 0 && (
        <section aria-labelledby="problems" className="mt-6 rounded-xl border-2 border-yarn p-4">
          <h2 id="problems" className="text-2xl">
            Needs you
          </h2>
          <ul className="mt-2">
            {problems.map((order) => (
              <li key={order.id} className="py-1">
                <Link href={`/admin/orders/${order.id}`} className="inline-flex min-h-11 items-center font-bold text-blue underline underline-offset-4">
                  {orderName(order)}
                </Link>{" "}
                {order.problem}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Show" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {TABS.map(([s, label]) => (
          <Link
            key={s}
            href={`/admin/orders?show=${s}`}
            aria-current={s === stage ? "page" : undefined}
            className="flex min-h-11 items-center justify-between rounded-lg border-2 border-rule px-3 font-semibold hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-paper"
          >
            {label} <span>{count(s)}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 && <p className="py-12 text-soft">{empty}</p>}
      <ul className="mt-4 divide-y divide-rule">
        {shown.map((order) => {
          const money = moneyLine(order);
          const lapsed = isLapsed(order, now);
          return (
            <li key={order.id} className="relative py-4">
              <p className="text-soft">
                {orderName(order)}, {order.kind === "custom" ? "custom rug" : "from the shop"}
              </p>
              <h2 className="mt-1 text-xl wrap-anywhere">
                <Link href={`/admin/orders/${order.id}`} className="after:absolute after:inset-0 hover:text-blue">
                  {order.title}
                </Link>
              </h2>
              <p className="wrap-anywhere">
                {order.customerName}, {order.area}
              </p>
              <p className={`mt-1 font-bold ${money.ok || lapsed ? "" : "border-l-4 border-yarn pl-2"}`}>{lapsed ? "Checkout not finished" : money.text}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
