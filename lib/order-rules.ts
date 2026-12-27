import type { ORDER_KINDS, PAYMENT_KINDS, PAYMENT_STATES, STAGES } from "@/db/schema";
import { formatKes } from "./size";

// The rules about money and stages. Nothing here touches the database, so pages and tests can use it freely.

export type OrderKind = (typeof ORDER_KINDS)[number];
export type Stage = (typeof STAGES)[number];
export type PaymentKind = (typeof PAYMENT_KINDS)[number];
export type PaymentState = (typeof PAYMENT_STATES)[number];

export type Payment = { id: string; kind: PaymentKind; amountKes: number; phone: string; state: PaymentState; provider: string; receipt: string | null; createdAt: Date; paidAt: Date | null };

export type Order = {
  id: string;
  number: number;
  token: string;
  kind: OrderKind;
  stage: Stage;
  rugId: string | null;
  title: string;
  customerName: string;
  customerPhone: string;
  area: string;
  priceKes: number;
  depositKes: number | null;
  deliveryKes: number | null;
  heldUntil: Date | null;
  problem: string | null;
  createdAt: Date;
  /** Oldest first. */
  payments: Payment[];
};

/** How long a rug is kept for someone while they pay. */
export const HOLD_MINUTES = 30;
/** M-Pesa gives up on a prompt after about a minute. After this long we let the customer ask for another. */
export const PROMPT_SECONDS = 90;

export const depositFor = (priceKes: number) => Math.round(priceKes / 2);

export const orderName = (order: Pick<Order, "number">) => `BR-${order.number}`;

export const paidKes = (order: Pick<Order, "payments">) => order.payments.reduce((sum, p) => sum + (p.state === "paid" ? p.amountKes : 0), 0);

export const totalKes = (order: Pick<Order, "priceKes" | "deliveryKes">) => order.priceKes + (order.deliveryKes ?? 0);

type Money = Pick<Order, "kind" | "stage" | "priceKes" | "depositKes" | "deliveryKes" | "payments">;

/**
 * What the customer should pay now, or null.
 * A shop rug: the full price first, then the delivery fee once it is agreed.
 * A custom rug: the deposit first, then the rest with delivery from the moment the rug is on its way.
 */
export function dueNow(order: Money): { kind: PaymentKind; amountKes: number } | null {
  const paid = paidKes(order);
  const due = (kind: PaymentKind, upTo: number) => (upTo > paid ? { kind, amountKes: upTo - paid } : null);
  if (order.stage === "cancelled") return null;
  if (order.stage === "waiting") return order.kind === "shop" ? due("full", order.priceKes) : due("deposit", order.depositKes ?? order.priceKes);
  if (order.kind === "shop") return due("delivery", totalKes(order));
  return order.stage === "sent" || order.stage === "delivered" ? due("balance", totalKes(order)) : null;
}

const NEXT: Partial<Record<Stage, Stage>> = { paid: "packed", packed: "sent", sent: "delivered" };
export const nextStage = (stage: Stage) => NEXT[stage] ?? null;

/** Why the order cannot move on yet, in words for the owner. Null when it can. */
export function heldBack(order: Money): string | null {
  if (nextStage(order.stage) !== "sent") return null;
  if (order.deliveryKes === null) return "Add the delivery fee first. Enter 0 if there isn’t one.";
  if (order.kind === "shop" && dueNow(order)) return "The delivery fee isn’t paid yet. Send the payment link first.";
  return null;
}

export const isHeld = (order: Pick<Order, "stage" | "heldUntil">, now: Date) => order.stage === "waiting" && order.heldUntil !== null && order.heldUntil > now;

/** A checkout nobody finished. The rug is back in the shop. */
export const isLapsed = (order: Pick<Order, "kind" | "stage" | "heldUntil">, now: Date) => order.kind === "shop" && order.stage === "waiting" && !isHeld(order, now);

/** The prompt that is probably still on the customer's phone. */
export function livePrompt(order: Pick<Order, "payments">, now: Date): Payment | null {
  const last = order.payments.at(-1);
  return last?.state === "waiting" && now.getTime() - last.createdAt.getTime() < PROMPT_SECONDS * 1000 ? last : null;
}

export const PAYMENT_LABELS: Record<PaymentKind, string> = { full: "Full price", deposit: "Deposit", balance: "Balance", delivery: "Delivery fee" };

/** Where the money stands, for the owner. `ok` means there is nothing to chase at this stage. */
export function moneyLine(order: Money): { ok: boolean; text: string } {
  const due = dueNow(order);
  if (due) return { ok: false, text: `${PAYMENT_LABELS[due.kind]} not paid: ${formatKes(due.amountKes)}` };
  const paid = paidKes(order);
  if (order.stage === "cancelled") return { ok: paid === 0, text: paid ? `${formatKes(paid)} was paid` : "Nothing was paid" };
  if (paid < totalKes(order)) return { ok: true, text: `Deposit paid. ${formatKes(totalKes(order) - paid)} left to pay on delivery day` };
  return order.deliveryKes === null ? { ok: true, text: "Rug paid. Delivery fee not added yet" } : { ok: true, text: "Paid in full" };
}
