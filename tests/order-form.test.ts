import { expect, test } from "vitest";
import { readCheckoutForm, readFee, readOrderForm } from "@/lib/forms";
import { customerMessage } from "@/lib/order-messages";
import type { Order } from "@/lib/order-rules";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const order = { title: "Lion rug", price: "12,000", delivery: "", customerName: "Amina", phone: "0712 345 678", area: "Nakuru" };

test("the checkout needs a name, a Kenyan mobile number and a place", () => {
  expect(readCheckoutForm(form({ customerName: " Amina ", phone: "0712 345 678", area: "Nakuru" }))).toEqual({ ok: true, input: { customerName: "Amina", customerPhone: "254712345678", area: "Nakuru" } });
  const empty = readCheckoutForm(form({}));
  expect(empty.ok ? [] : Object.keys(empty.errors)).toEqual(["customerName", "phone", "area"]);
  const long = readCheckoutForm(form({ customerName: "a".repeat(121), phone: "0712345678", area: "Nakuru" }));
  expect(long.ok ? [] : Object.keys(long.errors)).toEqual(["customerName"]);
});

test("a custom order needs an agreed price, and the delivery fee can wait", () => {
  expect(readOrderForm(form(order))).toMatchObject({ ok: true, input: { priceKes: 12000, deliveryKes: null, customerPhone: "254712345678" } });
  expect(readOrderForm(form({ ...order, delivery: "0" }))).toMatchObject({ ok: true, input: { deliveryKes: 0 } });
  const wrong = readOrderForm(form({ ...order, price: "", delivery: "ask" }));
  expect(wrong.ok ? [] : Object.keys(wrong.errors)).toEqual(["price", "delivery"]);
});

test("reads delivery fees", () => {
  expect(["0", "500", "1,200", "", "-5", "5.5"].map(readFee)).toEqual([0, 500, 1200, null, undefined, undefined]);
});

test("the WhatsApp message says what to pay now and carries the link", () => {
  const saved: Order = {
    id: "1", number: 1001, token: "t", kind: "custom", stage: "waiting", rugId: null, title: "Lion rug", customerName: "Amina", customerPhone: "254712345678", area: "Nakuru",
    priceKes: 12000, depositKes: 6000, deliveryKes: 500, heldUntil: null, problem: null, createdAt: new Date(),
    payments: [],
  };
  expect(customerMessage(saved, "https://x/order/t").message).toMatch(/BR-1001.*50% deposit of KES 6,000[^]*https:\/\/x\/order\/t/);
  const paid = { id: "p", kind: "deposit", amountKes: 6000, phone: "254712345678", state: "paid", provider: "test", receipt: null, createdAt: new Date(), paidAt: new Date() } as const;
  expect(customerMessage({ ...saved, stage: "sent", payments: [paid] }, "link").message).toContain("KES 6,500");
  expect(customerMessage({ ...saved, stage: "paid", payments: [paid] }, "link").message).not.toContain("KES");
});
