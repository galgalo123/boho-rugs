import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDb } from "@/db/client";
import { orders, rugs } from "@/db/schema";
import { mpesa } from "@/lib/mpesa";
import { dueNow, heldBack, isLapsed, moneyLine } from "@/lib/order-rules";
import { cancelOrder, clearProblem, createCustomOrder, getOrder, getOrderByToken, heldRugs, moveOn, requestPayment, setDelivery, settlePayment, startCheckout } from "@/lib/orders";
import { createRug, deleteRug, getById, markSold, updateRug, type Rug } from "@/lib/rugs";

const PHONE = "254712345678";
const customer = { customerName: "Amina", customerPhone: PHONE, area: "Kilimani, Nairobi" };
const START = new Date("2026-12-27T10:00:00Z");
const later = (minutes: number) => new Date(START.getTime() + minutes * 60_000);

let rug: Rug;
beforeEach(async () => {
  const db = await getDb();
  await db.delete(orders);
  await db.delete(rugs);
  rug = await createRug({ name: "Sunset", description: "", priceKes: 12000, lengthCm: 150, widthCm: 240, shape: "rectangle", status: "for_sale", featured: false });
});

const buy = async (address = "1.1.1.1", now = START) => {
  const result = await startCheckout(rug.id, 12000, customer, address, now);
  if (!result.ok) throw new Error(result.problem);
  return result.token;
};
const ask = async (token: string, amount: number, now = START, phone = PHONE) => {
  const result = await requestPayment(token, phone, amount, now);
  if (!result.ok) throw new Error(result.problem);
  return result.paymentId;
};
const pay = async (token: string, amount: number, now = START, phone = PHONE) => settlePayment(await ask(token, amount, now, phone), { paid: true, amountKes: amount, receipt: "SLR1" }, now);
const order = async (token: string) => (await getOrderByToken(token))!;
const status = async () => (await getById(rug.id))?.status;
const custom = async (deliveryKes: number | null = 500) => (await getOrder(await createCustomOrder({ ...customer, title: "Lion rug", priceKes: 12000, deliveryKes })))!;

describe("buying a rug from the shop", () => {
  test("holds it, then marks it sold once paid", async () => {
    const token = await buy();
    expect([...(await heldRugs(START)).keys()]).toEqual([rug.id]);
    expect(await status()).toBe("for_sale");
    await pay(token, 12000);
    expect((await order(token)).stage).toBe("paid");
    expect(await status()).toBe("past_work");
    expect((await heldRugs(START)).size).toBe(0);
  });

  test("two people at once: only one gets it", async () => {
    const both = await Promise.all([startCheckout(rug.id, 12000, customer, "1.1.1.1", START), startCheckout(rug.id, 12000, customer, "2.2.2.2", START)]);
    expect(both.filter((r) => r.ok)).toHaveLength(1);
    expect(both).toContainEqual({ ok: false, problem: "held" });
  });

  test("goes back on sale after 30 minutes", async () => {
    const token = await buy();
    expect(await startCheckout(rug.id, 12000, customer, "2.2.2.2", later(29))).toEqual({ ok: false, problem: "held" });
    expect(isLapsed(await order(token), later(31))).toBe(true);
    expect((await startCheckout(rug.id, 12000, customer, "2.2.2.2", later(31))).ok).toBe(true);
    expect(await requestPayment(token, PHONE, 12000, later(32))).toEqual({ ok: false, problem: "gone" });
  });

  test("is refused when sold, without a price, or when the price has changed", async () => {
    expect(await startCheckout(rug.id, 9000, customer, "a", START)).toEqual({ ok: false, problem: "price" });
    await updateRug(rug.id, { ...rug, priceKes: null });
    expect(await startCheckout(rug.id, 12000, customer, "a", START)).toEqual({ ok: false, problem: "gone" });
    await updateRug(rug.id, { ...rug, status: "past_work" });
    expect(await startCheckout(rug.id, 12000, customer, "a", START)).toEqual({ ok: false, problem: "gone" });
    expect(await startCheckout("nonsense", 12000, customer, "a", START)).toEqual({ ok: false, problem: "gone" });
  });

  test("one visitor cannot hold more than three rugs", async () => {
    for (let i = 0; i < 3; i++) {
      const other = await createRug({ ...rug, name: `Rug ${i}` });
      expect((await startCheckout(other.id, 12000, customer, "1.1.1.1", START)).ok).toBe(true);
    }
    expect(await startCheckout(rug.id, 12000, customer, "1.1.1.1", START)).toEqual({ ok: false, problem: "many" });
    expect((await startCheckout(rug.id, 12000, customer, "2.2.2.2", START)).ok).toBe(true);
  });

  test("a payment that lands late still gets the rug if it is free", async () => {
    const token = await buy();
    const payment = await ask(token, 12000);
    await settlePayment(payment, { paid: true, amountKes: 12000, receipt: "SLR1" }, later(45));
    expect((await order(token)).stage).toBe("paid");
    expect(await status()).toBe("past_work");
  });

  test("a payment that lands after someone else bought it asks the owner to refund", async () => {
    const first = await buy();
    const slow = await ask(first, 12000);
    const second = await buy("2.2.2.2", later(40));
    await pay(second, 12000, later(41), "254700000002");
    await settlePayment(slow, { paid: true, amountKes: 12000, receipt: "SLR2" }, later(42));
    expect(await order(first)).toMatchObject({ stage: "cancelled", problem: expect.stringContaining("Refund KES 12,000") });
    expect((await order(second)).stage).toBe("paid");
  });

  test("a rug sold by hand or deleted while someone pays also asks for a refund", async () => {
    const token = await buy();
    const payment = await ask(token, 12000);
    await markSold(rug.id);
    await settlePayment(payment, { paid: true, amountKes: 12000, receipt: "A" }, START);
    expect((await order(token)).problem).toContain("Refund KES 12,000");

    const other = await createRug({ ...rug, name: "Other" });
    const again = await startCheckout(other.id, 12000, customer, "a", START);
    if (!again.ok) throw new Error();
    const late = await ask(again.token, 12000, START, "254700000003");
    await deleteRug(other.id);
    await settlePayment(late, { paid: true, amountKes: 12000, receipt: "B" }, START);
    expect(await order(again.token)).toMatchObject({ title: "Other", rugId: null, stage: "cancelled" });
  });

  test("the delivery fee is paid with the same link, before it can be sent", async () => {
    const token = await buy();
    await pay(token, 12000);
    const { id } = await order(token);
    await moveOn(id, "paid");
    expect(heldBack(await order(token))).toContain("delivery fee");
    await moveOn(id, "packed");
    expect((await order(token)).stage).toBe("packed");
    await setDelivery(id, 500);
    expect(dueNow(await order(token))).toEqual({ kind: "delivery", amountKes: 500 });
    await moveOn(id, "packed");
    expect((await order(token)).stage).toBe("packed");
    await pay(token, 500, later(5));
    await moveOn(id, "packed");
    expect((await order(token)).stage).toBe("sent");
    expect(moneyLine(await order(token))).toEqual({ ok: true, text: "Paid in full" });
  });

  test("cancelling a paid order puts the rug back in the shop", async () => {
    const token = await buy();
    await pay(token, 12000);
    await cancelOrder((await order(token)).id);
    expect(await status()).toBe("for_sale");
    expect((await order(token)).stage).toBe("cancelled");
  });

  test("cancelling an unpaid order ends the hold and leaves a hand-sold rug alone", async () => {
    const token = await buy();
    await markSold(rug.id);
    await cancelOrder((await order(token)).id);
    expect((await heldRugs(START)).size).toBe(0);
    expect(await status()).toBe("past_work");
  });
});

describe("a custom order", () => {
  test("takes half first, then the rest with delivery once the rug is on its way", async () => {
    const { id, token } = await custom();
    expect(dueNow(await order(token))).toEqual({ kind: "deposit", amountKes: 6000 });
    await moveOn(id, "waiting");
    expect((await order(token)).stage).toBe("waiting");
    await pay(token, 6000);
    expect((await order(token)).stage).toBe("paid");
    expect(dueNow(await order(token))).toBeNull();
    expect(await requestPayment(token, PHONE, 6500, later(5))).toEqual({ ok: false, problem: "nothing" });
    await moveOn(id, "paid");
    await moveOn(id, "packed");
    expect(dueNow(await order(token))).toEqual({ kind: "balance", amountKes: 6500 });
    expect(moneyLine(await order(token))).toEqual({ ok: false, text: "Balance not paid: KES 6,500" });
    await pay(token, 6500, later(5));
    expect(moneyLine(await order(token))).toEqual({ ok: true, text: "Paid in full" });
  });

  test("cannot be sent before the delivery fee is known, and nothing is lost on odd prices", async () => {
    const id = await createCustomOrder({ ...customer, title: "Odd", priceKes: 12345, deliveryKes: null });
    const { token } = (await getOrder(id))!;
    const deposit = dueNow(await order(token))!.amountKes;
    await pay(token, deposit);
    await moveOn(id, "paid");
    await moveOn(id, "packed");
    expect((await order(token)).stage).toBe("packed");
    await setDelivery(id, 0);
    await moveOn(id, "packed");
    expect(deposit + dueNow(await order(token))!.amountKes).toBe(12345);
  });

  test("a double tap moves it on once", async () => {
    const { id, token } = await custom();
    await pay(token, 6000);
    await Promise.all([moveOn(id, "paid"), moveOn(id, "paid")]);
    expect((await order(token)).stage).toBe("packed");
  });

  test("the delivery fee cannot drop below what was paid", async () => {
    const { id, token } = await custom();
    await pay(token, 6000);
    await moveOn(id, "paid");
    await moveOn(id, "packed");
    await pay(token, 6500, later(5));
    expect(await setDelivery(id, 100)).toBe(false);
    expect(await setDelivery(id, 800)).toBe(true);
    expect(dueNow(await order(token))).toEqual({ kind: "balance", amountKes: 300 });
  });
});

describe("payments", () => {
  test("the same answer twice counts once", async () => {
    const { token } = await custom();
    const payment = await ask(token, 6000);
    const paid = { paid: true, amountKes: 6000, receipt: "SLR1" } as const;
    await Promise.all([settlePayment(payment, paid, START), settlePayment(payment, paid, START)]);
    await settlePayment(payment, { paid: false }, START);
    const now = await order(token);
    expect(now.payments).toHaveLength(1);
    expect(now).toMatchObject({ stage: "paid", problem: null, payments: [{ state: "paid", amountKes: 6000 }] });
  });

  test("a cancelled prompt can be tried again", async () => {
    const { token } = await custom();
    await settlePayment(await ask(token, 6000), { paid: false }, START);
    expect((await order(token)).stage).toBe("waiting");
    await pay(token, 6000);
    expect((await order(token)).stage).toBe("paid");
  });

  test("a second prompt waits for the first, and two that both go through ask for a refund", async () => {
    const { id, token } = await custom();
    const first = await ask(token, 6000);
    expect(await requestPayment(token, PHONE, 6000, later(1))).toEqual({ ok: false, problem: "wait" });
    const second = await ask(token, 6000, later(2));
    await settlePayment(second, { paid: true, amountKes: 6000, receipt: "A" }, later(2));
    await settlePayment(first, { paid: true, amountKes: 6000, receipt: "B" }, later(3));
    expect((await order(token)).problem).toContain("Refund");
    await clearProblem(id);
    expect((await order(token)).problem).toBeNull();
  });

  test("a different amount never passes for the full one", async () => {
    const { token } = await custom();
    await settlePayment(await ask(token, 6000), { paid: true, amountKes: 10, receipt: "A" }, START);
    expect(await order(token)).toMatchObject({ stage: "waiting", problem: expect.stringContaining("Only KES 10") });
    expect(dueNow(await order(token))!.amountKes).toBe(5990);
    expect(await requestPayment(token, PHONE, 6000, later(5))).toEqual({ ok: false, problem: "amount" });
  });

  test("money for a cancelled order is written down for a refund", async () => {
    const { id, token } = await custom();
    const payment = await ask(token, 6000);
    await cancelOrder(id);
    await settlePayment(payment, { paid: true, amountKes: 6000, receipt: "A" }, START);
    expect(await order(token)).toMatchObject({ stage: "cancelled", problem: expect.stringContaining("KES 6,000") });
  });

  test("one phone cannot be sent prompt after prompt", async () => {
    for (let i = 0; i < 6; i++) await ask((await custom()).token, 6000);
    expect(await requestPayment((await custom()).token, PHONE, 6000, START)).toEqual({ ok: false, problem: "many" });
    expect((await requestPayment((await custom()).token, PHONE, 6000, later(61))).ok).toBe(true);
  });

  test("made-up links and ids do nothing", async () => {
    expect(await requestPayment("nope", PHONE, 1, START)).toEqual({ ok: false, problem: "missing" });
    await settlePayment("nope", { paid: true, amountKes: 1, receipt: "A" });
    await moveOn("nope", "paid");
    expect(await getOrder("nope")).toBeNull();
  });

  test("pretend payments are off as soon as the site uses its online storage", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://online");
    expect(mpesa()).toBeNull();
    vi.unstubAllEnvs();
  });
});
