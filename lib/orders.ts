import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, gt, inArray, type SQL } from "drizzle-orm";
import { getDb, type Db } from "@/db/client";
import { orders, payments, rugs } from "@/db/schema";
import { mpesa } from "./mpesa";
import { depositFor, dueNow, heldBack, HOLD_MINUTES, isHeld, livePrompt, nextStage, orderName, paidKes, type Order, type Stage } from "./order-rules";
import { isId } from "./rugs";
import { formatKes } from "./size";

type Tx = Pick<Db, "select" | "insert" | "update" | "$count">;

/** Checkouts one visitor may have open at once, so nobody can put the whole shop on hold. */
const MAX_HOLDS = 3;
/** Prompts to one phone in an hour, so the site cannot be used to pester someone. */
const MAX_PROMPTS = 6;
const HOUR_MS = 60 * 60 * 1000;

const holdFrom = (now: Date) => new Date(now.getTime() + HOLD_MINUTES * 60 * 1000);
const newToken = () => randomBytes(18).toString("base64url");

type Row = typeof orders.$inferSelect;
const toOrder = (row: Row, paid: (typeof payments.$inferSelect)[]): Order => ({
  id: row.id,
  number: row.number,
  token: row.token,
  kind: row.kind,
  stage: row.stage,
  rugId: row.rugId,
  title: row.title,
  customerName: row.customerName,
  customerPhone: row.customerPhone,
  area: row.area,
  priceKes: row.priceKes,
  depositKes: row.depositKes,
  deliveryKes: row.deliveryKes,
  heldUntil: row.heldUntil,
  problem: row.problem,
  createdAt: row.createdAt,
  payments: paid.map((p) => ({ id: p.id, kind: p.kind, amountKes: p.amountKes, phone: p.phone, state: p.state, provider: p.provider, receipt: p.receipt, createdAt: p.createdAt, paidAt: p.paidAt })),
});

async function find(where?: SQL): Promise<Order[]> {
  const db = await getDb();
  const rows = await db.select().from(orders).where(where).orderBy(desc(orders.number));
  if (!rows.length) return [];
  const all = await db.select().from(payments).where(inArray(payments.orderId, rows.map((r) => r.id))).orderBy(asc(payments.createdAt));
  return rows.map((row) => toOrder(row, all.filter((p) => p.orderId === row.id)));
}

/** Holds the order until the change is finished, so a payment and a tap in the admin cannot clash. */
async function lockOrder(tx: Tx, where: SQL): Promise<Order | null> {
  const [row] = await tx.select().from(orders).where(where).for("update");
  if (!row) return null;
  return toOrder(row, await tx.select().from(payments).where(eq(payments.orderId, row.id)).orderBy(asc(payments.createdAt)));
}

async function lockRug(tx: Tx, id: string | null) {
  if (!id) return null;
  const [rug] = await tx.select({ id: rugs.id, name: rugs.name, status: rugs.status, priceKes: rugs.priceKes }).from(rugs).where(eq(rugs.id, id)).for("update");
  return rug ?? null;
}

const activeHold = (now: Date) => and(eq(orders.stage, "waiting"), gt(orders.heldUntil, now))!;

/** Whether someone other than this order is paying for the rug right now. */
const heldByOther = async (tx: Tx, rugId: string, orderId: string | null, now: Date) =>
  (await tx.select({ id: orders.id }).from(orders).where(and(eq(orders.rugId, rugId), activeHold(now)))).some((o) => o.id !== orderId);

export const listOrders = () => find();
export const getOrder = async (id: string): Promise<Order | null> => (isId(id) ? ((await find(eq(orders.id, id)))[0] ?? null) : null);
export const getOrderByToken = async (token: string): Promise<Order | null> => (await find(eq(orders.token, token)))[0] ?? null;

/** Rugs someone is paying for right now, with the secret part of that order's link. Never send the link to a page. */
export async function heldRugs(now = new Date()): Promise<Map<string, string>> {
  const db = await getDb();
  const rows = await db.select({ rugId: orders.rugId, token: orders.token }).from(orders).where(activeHold(now));
  return new Map(rows.flatMap((r) => (r.rugId ? [[r.rugId, r.token] as const] : [])));
}

export type Customer = { customerName: string; customerPhone: string; area: string };
export type CheckoutProblem = "gone" | "held" | "price" | "many";

/** Holds the rug and starts an order for it. `shownKes` is the price the customer saw. */
export async function startCheckout(rugId: string, shownKes: number, customer: Customer, address: string, now = new Date()): Promise<{ ok: true; token: string } | { ok: false; problem: CheckoutProblem }> {
  if (!isId(rugId)) return { ok: false, problem: "gone" };
  const db = await getDb();
  return db.transaction(async (tx) => {
    const rug = await lockRug(tx, rugId);
    if (rug?.status !== "for_sale" || rug.priceKes === null) return { ok: false, problem: "gone" };
    if (await heldByOther(tx, rugId, null, now)) return { ok: false, problem: "held" };
    if (rug.priceKes !== shownKes) return { ok: false, problem: "price" };
    if (address !== "unknown" && (await tx.$count(orders, and(eq(orders.address, address), activeHold(now)))) >= MAX_HOLDS) return { ok: false, problem: "many" };
    const token = newToken();
    await tx.insert(orders).values({ token, kind: "shop", rugId, title: rug.name, ...customer, priceKes: rug.priceKes, heldUntil: holdFrom(now), address });
    return { ok: true, token };
  });
}

export async function createCustomOrder(input: Customer & { title: string; priceKes: number; deliveryKes: number | null }): Promise<string> {
  const db = await getDb();
  const { title, customerName, customerPhone, area, priceKes, deliveryKes } = input;
  const [row] = await db
    .insert(orders)
    .values({ token: newToken(), kind: "custom", title, customerName, customerPhone, area, priceKes, deliveryKes, depositKes: depositFor(priceKes) })
    .returning({ id: orders.id });
  return row.id;
}

export type PayProblem = "closed" | "missing" | "nothing" | "amount" | "wait" | "gone" | "many" | "failed";

/** Sends a prompt for whatever is due now. `shownKes` is the amount the customer saw on the button. */
export async function requestPayment(token: string, phone: string, shownKes: number, now = new Date()): Promise<{ ok: true; paymentId: string } | { ok: false; problem: PayProblem }> {
  const provider = mpesa();
  if (!provider) return { ok: false, problem: "closed" };
  const db = await getDb();
  const asked = await db.transaction(async (tx) => {
    const fail = (problem: PayProblem) => ({ ok: false, problem }) as const;
    const order = await lockOrder(tx, eq(orders.token, token));
    if (!order) return fail("missing");
    const due = dueNow(order);
    if (!due) return fail("nothing");
    if (due.amountKes !== shownKes) return fail("amount");
    if (livePrompt(order, now)) return fail("wait");
    if (order.kind === "shop" && order.stage === "waiting") {
      // The hold may have ended since, so the rug has to be free still.
      const rug = await lockRug(tx, order.rugId);
      const theirs = isHeld(order, now) && rug !== null && rug.status !== "past_work";
      if (!rug || (!theirs && (rug.status !== "for_sale" || (await heldByOther(tx, rug.id, order.id, now))))) return fail("gone");
    }
    const recent = await tx.$count(payments, and(eq(payments.phone, phone), gt(payments.createdAt, new Date(now.getTime() - HOUR_MS))));
    const forOrder = order.payments.filter((p) => p.createdAt.getTime() > now.getTime() - HOUR_MS).length;
    if (Math.max(recent, forOrder) >= MAX_PROMPTS) return fail("many");

    if (order.kind === "shop" && order.stage === "waiting") await tx.update(orders).set({ heldUntil: holdFrom(now) }).where(eq(orders.id, order.id));
    const [added] = await tx.insert(payments).values({ orderId: order.id, ...due, phone, provider: provider.name, createdAt: now }).returning({ id: payments.id });
    return { ok: true, paymentId: added.id, amountKes: due.amountKes, reference: orderName(order) } as const;
  });
  if (!asked.ok) return asked;

  const { paymentId, amountKes, reference } = asked;
  try {
    const providerRef = await provider.prompt({ paymentId, phone, amountKes, reference });
    await db.update(payments).set({ providerRef }).where(eq(payments.id, paymentId));
    return { ok: true, paymentId };
  } catch (error) {
    console.error(error);
    await db.update(payments).set({ state: "failed" }).where(and(eq(payments.id, paymentId), eq(payments.state, "waiting")));
    return { ok: false, problem: "failed" };
  }
}

export type Outcome = { paid: false } | { paid: true; amountKes: number; receipt: string };

/**
 * Records the provider's answer. Only call it with an answer that has been checked to come from the provider.
 * The same answer can arrive twice, or long after the customer gave up: money that arrived is always written down,
 * and anything the owner must put right by hand becomes the order's `problem`.
 */
export async function settlePayment(paymentId: string, outcome: Outcome, now = new Date()): Promise<void> {
  if (!isId(paymentId)) return;
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [found] = await tx.select({ orderId: payments.orderId }).from(payments).where(eq(payments.id, paymentId));
    const order = found && (await lockOrder(tx, eq(orders.id, found.orderId)));
    const payment = order?.payments.find((p) => p.id === paymentId);
    if (!order || !payment || payment.state === "paid") return;
    if (!outcome.paid) {
      await tx.update(payments).set({ state: "failed" }).where(eq(payments.id, paymentId));
      return;
    }

    const { amountKes, receipt } = outcome;
    await tx.update(payments).set({ state: "paid", amountKes, receipt, paidAt: now }).where(eq(payments.id, paymentId));
    const due = dueNow(order);
    const change: { stage?: Stage; problem?: string } = {};

    if (!due) change.problem = `${formatKes(amountKes)} arrived when nothing was due. Refund it.`;
    else if (amountKes > due.amountKes) change.problem = `The customer paid ${formatKes(amountKes - due.amountKes)} too much. Refund the extra.`;
    else if (order.stage === "waiting" && amountKes < due.amountKes) change.problem = `Only ${formatKes(amountKes)} of ${formatKes(due.amountKes)} arrived. Check with the customer.`;

    if (due && order.stage === "waiting" && amountKes >= due.amountKes) {
      if (order.kind === "custom") change.stage = "paid";
      else {
        const rug = await lockRug(tx, order.rugId);
        const free = rug && (rug.status === "for_sale" || (isHeld(order, now) && rug.status !== "past_work"));
        if (free) {
          await tx.update(rugs).set({ status: "past_work" }).where(eq(rugs.id, rug.id));
          change.stage = "paid";
        } else {
          change.stage = "cancelled";
          change.problem = `This rug was already gone when the payment arrived. Refund ${formatKes(paidKes(order) + amountKes)}.`;
        }
      }
    }
    if (Object.keys(change).length) await tx.update(orders).set(change).where(eq(orders.id, order.id));
  });
}

/** Moves the order one stage on. `from` is the stage the owner was looking at, so a double tap moves it once. */
export async function moveOn(id: string, from: Stage): Promise<void> {
  if (!isId(id)) return;
  const db = await getDb();
  await db.transaction(async (tx) => {
    const order = await lockOrder(tx, eq(orders.id, id));
    const stage = order && nextStage(order.stage);
    if (!stage || order.stage !== from || heldBack(order)) return;
    await tx.update(orders).set({ stage }).where(eq(orders.id, id));
  });
}

/** Gives back false when the fee can no longer change, because the order is closed or it would drop below what is paid. */
export async function setDelivery(id: string, deliveryKes: number): Promise<boolean> {
  if (!isId(id)) return false;
  const db = await getDb();
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, eq(orders.id, id));
    if (!order || order.stage === "cancelled" || order.priceKes + deliveryKes < paidKes(order)) return false;
    await tx.update(orders).set({ deliveryKes }).where(eq(orders.id, id));
    return true;
  });
}

/** A shop rug this order had sold goes back on sale. Refunds are made by hand. */
export async function cancelOrder(id: string): Promise<void> {
  if (!isId(id)) return;
  const db = await getDb();
  await db.transaction(async (tx) => {
    const order = await lockOrder(tx, eq(orders.id, id));
    if (!order || order.stage === "cancelled") return;
    await tx.update(orders).set({ stage: "cancelled" }).where(eq(orders.id, id));
    if (order.kind !== "shop" || order.stage === "waiting") return;
    const rug = await lockRug(tx, order.rugId);
    if (rug?.status === "past_work") await tx.update(rugs).set({ status: "for_sale" }).where(eq(rugs.id, rug.id));
  });
}

export async function clearProblem(id: string): Promise<void> {
  if (!isId(id)) return;
  const db = await getDb();
  await db.update(orders).set({ problem: null }).where(eq(orders.id, id));
}
