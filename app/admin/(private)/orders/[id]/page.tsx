import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CancelOrder, CopyLink, DeliveryForm } from "@/components/OrderForms";
import { OrderSum } from "@/components/OrderSum";
import { OrderThread } from "@/components/OrderThread";
import { Refresh } from "@/components/Refresh";
import { SubmitButton } from "@/components/SubmitButton";
import { requireOwner } from "@/lib/auth";
import { TEST_PROVIDER } from "@/lib/mpesa";
import { customerMessage } from "@/lib/order-messages";
import { dueNow, heldBack, HOLD_MINUTES, isHeld, isLapsed, moneyLine, nextStage, orderName, paidKes, PAYMENT_LABELS, type Order, type Stage } from "@/lib/order-rules";
import { getOrder } from "@/lib/orders";
import { siteUrl } from "@/lib/public";
import { formatKes } from "@/lib/size";
import { localNumber, whatsappLink } from "@/lib/whatsapp";
import { moveOrderOn, problemSorted } from "../../../order-actions";

export const metadata: Metadata = { title: "Order" };

const MOVE: Partial<Record<Stage, string>> = { packed: "Mark as packed", sent: "Mark as sent", delivered: "Mark as delivered" };
const STATES = { waiting: "No answer yet", paid: "Paid", failed: "Didn’t go through" };
const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });

/** What the money means for the next thing the owner does. */
function advice(order: Order, now: Date): string {
  const due = dueNow(order);
  if (isLapsed(order, now)) return "They didn’t finish paying, so the rug is back in the shop.";
  if (isHeld(order, now)) return `The rug is held for up to ${HOLD_MINUTES} minutes while they pay.`;
  if (due?.kind === "deposit") return "Don’t start the rug yet.";
  if (due?.kind === "balance") return order.stage === "sent" ? "Keep the rider there until this says paid." : "The rug was handed over, but this is still owed.";
  if (due?.kind === "delivery") return "Don’t send the rug yet.";
  if (order.stage === "sent") return "The rider can go.";
  return "";
}

function cancelEffect(order: Order): string {
  const paid = paidKes(order);
  const back = order.kind === "shop" && order.stage !== "waiting" ? "The rug goes back in the shop. " : "";
  return `${back}The customer’s link stops taking payments. ${paid ? `They have paid ${formatKes(paid)}. Any refund is yours to send, the website doesn’t do it.` : "Nothing has been paid."}`;
}

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireOwner();
  const order = await getOrder((await params).id);
  if (!order) notFound();

  const now = new Date();
  const lapsed = isLapsed(order, now);
  const money = moneyLine(order);
  const next = nextStage(order.stage);
  const stop = heldBack(order);
  const { button, message } = customerMessage(order, `${await siteUrl()}/order/${order.token}`);
  const open = order.stage !== "cancelled";

  return (
    <>
      {dueNow(order) && !lapsed && <Refresh seconds={4} />}
      <p className="text-soft">
        {orderName(order)}, {order.kind === "custom" ? "custom rug" : "from the shop"}, {when.format(order.createdAt)}
      </p>
      <h1 className="mt-2 text-4xl wrap-anywhere md:text-5xl">{order.title}</h1>

      {order.problem && (
        <div role="alert" className="mt-6 rounded-xl border-2 border-yarn p-4">
          <p className="font-bold">{order.problem}</p>
          <form action={problemSorted.bind(null, order.id)}>
            <SubmitButton className="mt-2 min-h-11 cursor-pointer font-bold text-blue underline underline-offset-4 disabled:opacity-60">I’ve sorted this</SubmitButton>
          </form>
        </div>
      )}

      <div role="status" className={`mt-6 rounded-xl p-5 ${money.ok || lapsed ? "bg-ink text-paper" : "border-2 border-yarn"}`}>
        <p className="font-display text-3xl font-extrabold leading-none tracking-tight">{lapsed ? "Checkout not finished" : money.text.replaceAll("KES ", "KES\u00a0")}</p>
        {advice(order, now) && <p className="mt-2">{advice(order, now)}</p>}
      </div>

      {open && order.stage !== "waiting" && (
        <div className="mt-8">
          <OrderThread kind={order.kind} stage={order.stage} />
        </div>
      )}

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a href={whatsappLink(order.customerPhone, message)} target="_blank" rel="noreferrer" className={`btn ${dueNow(order) ? "bg-blue text-paper hover:bg-blue-deep" : "border-2 border-ink hover:bg-ink hover:text-paper"}`}>
          {button}
        </a>
        {next && !stop && (
          <form action={moveOrderOn.bind(null, order.id, order.stage)}>
            <SubmitButton className={`btn w-full cursor-pointer disabled:opacity-60 ${dueNow(order) ? "border-2 border-ink hover:bg-ink hover:text-paper" : "bg-blue text-paper hover:bg-blue-deep"}`}>{MOVE[next]}</SubmitButton>
          </form>
        )}
      </div>
      {stop && <p className="mt-3 border-l-4 border-yarn pl-3 font-semibold">{stop}</p>}
      {order.kind === "custom" && order.stage === "packed" && !stop && <p className="mt-3 text-soft">Once you mark it as sent, the customer can pay the balance.</p>}

      <h2 className="mt-12 border-t-2 border-ink pt-8 text-2xl">Money</h2>
      <div className="mt-2">
        <OrderSum order={order} />
      </div>
      {open && !(order.kind === "shop" && order.stage === "waiting") && (
        <div className="mt-6">
          <DeliveryForm id={order.id} fee={order.deliveryKes} />
        </div>
      )}
      {order.payments.length > 0 && (
        <ul aria-label="Payments" className="mt-6 divide-y divide-rule border-y border-rule">
          {order.payments.map((p) => (
            <li key={p.id} className="py-3">
              <p className="font-bold">
                {PAYMENT_LABELS[p.kind]}, {formatKes(p.amountKes)}: {STATES[p.state]}
              </p>
              <p className="text-soft">
                {when.format(p.paidAt ?? p.createdAt)}, from {localNumber(p.phone)}
                {p.provider === TEST_PROVIDER ? ". Test payment, no money moved" : p.receipt && `, receipt ${p.receipt}`}
              </p>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 border-t-2 border-ink pt-8 text-2xl">Customer</h2>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-soft">Name</dt>
        <dd className="font-semibold wrap-anywhere">{order.customerName}</dd>
        <dt className="text-soft">Phone</dt>
        <dd className="font-semibold">
          <a href={`tel:+${order.customerPhone}`} className="text-blue underline underline-offset-4">
            {localNumber(order.customerPhone)}
          </a>
        </dd>
        <dt className="text-soft">Deliver to</dt>
        <dd className="font-semibold wrap-anywhere">{order.area}</dd>
      </dl>
      <div className="mt-6">
        <CopyLink link={`${await siteUrl()}/order/${order.token}`} />
      </div>
      {order.rugId && (
        <Link href={`/admin/rugs/${order.rugId}`} className="mt-2 inline-flex min-h-11 items-center font-bold text-blue underline underline-offset-4">
          See the rug
        </Link>
      )}
      {open && order.stage !== "delivered" && !lapsed && (
        <div className="mt-12 border-t border-rule pt-6">
          <CancelOrder id={order.id} name={orderName(order)} effect={cancelEffect(order)} />
        </div>
      )}
    </>
  );
}
