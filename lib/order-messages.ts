import { dueNow, orderName, type Order, type PaymentKind } from "./order-rules";
import { formatKes } from "./size";

const PAY: Record<PaymentKind, (amount: string) => string> = {
  full: (amount) => `You can pay ${amount} for it here:`,
  deposit: (amount) => `To confirm your order, pay the 50% deposit of ${amount} here:`,
  balance: (amount) => `It’s on its way to you. The balance with delivery is ${amount}. Please pay it before the rider leaves:`,
  delivery: (amount) => `The delivery fee is ${amount}. You can pay it here, then we’ll send your rug:`,
};

/** A WhatsApp message to the customer for wherever the order is now. The owner reads it and taps send. */
export function customerMessage(order: Order, link: string): { button: string; message: string } {
  const due = dueNow(order);
  const start = `Hi ${order.customerName}, it’s Boho Rugs about ${order.title} (${orderName(order)}).`;
  if (due) return { button: "Send payment link on WhatsApp", message: `${start} ${PAY[due.kind](formatKes(due.amountKes))}\n${link}` };
  if (order.stage === "cancelled") return { button: "Message on WhatsApp", message: start };
  return { button: "Send update on WhatsApp", message: `${start} You can see how your order is doing here:\n${link}` };
}
