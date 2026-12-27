"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/admin/rug-actions";
import { readCheckoutForm, readPayPhone, type CheckoutField } from "@/lib/forms";
import { mpesa, TEST_PROVIDER } from "@/lib/mpesa";
import { HOLD_MINUTES, livePrompt } from "@/lib/order-rules";
import { getOrderByToken, requestPayment, settlePayment, startCheckout, type CheckoutProblem, type PayProblem } from "@/lib/orders";
import { ORDER_COOKIE, visitorAddress } from "@/lib/visitor";

const CHECKOUT_PROBLEMS: Record<CheckoutProblem, string> = {
  gone: "Sorry, this rug has just been sold.",
  held: `Someone else is paying for this rug right now. If they don’t finish within ${HOLD_MINUTES} minutes, you can buy it.`,
  price: "The price has just changed. Refresh this page to see the new one.",
  many: "You’re already holding a few rugs. Pay for one of those first, or message us on WhatsApp.",
};

const PAY_PROBLEMS: Record<PayProblem, string> = {
  closed: "We can’t take payments here right now. Message us on WhatsApp.",
  missing: "We can’t find this order. Message us on WhatsApp.",
  nothing: "There’s nothing to pay right now. Refresh this page.",
  amount: "The amount has changed. Refresh this page to see the new one.",
  wait: "We’ve already sent a prompt. Check your phone.",
  gone: "Sorry, someone else has bought this rug or is paying for it now.",
  many: "That’s a lot of tries. Wait an hour, or message us on WhatsApp.",
  failed: "We couldn’t reach M-Pesa. Wait a minute, then try again.",
};

/** Makes every page show the change, such as a rug that is now held. */
const changed = () => revalidatePath("/", "layout");

export async function checkout(rugId: string, priceKes: number, _previous: FormState<CheckoutField>, form: FormData): Promise<FormState<CheckoutField>> {
  const read = readCheckoutForm(form);
  if (!read.ok) return { errors: read.errors, saved: false };
  if (!mpesa()) return { errors: {}, saved: false, problem: PAY_PROBLEMS.closed };
  const started = await startCheckout(rugId, priceKes, read.input, visitorAddress(await headers()));
  if (!started.ok) return { errors: {}, saved: false, problem: CHECKOUT_PROBLEMS[started.problem] };

  (await cookies()).set(ORDER_COOKIE, started.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: HOLD_MINUTES * 60 });
  // If the prompt fails, the order page says so and offers another.
  await requestPayment(started.token, read.input.customerPhone, priceKes);
  changed();
  redirect(`/order/${started.token}`);
}

export async function pay(token: string, amountKes: number, _previous: FormState<"phone">, form: FormData): Promise<FormState<"phone">> {
  const read = readPayPhone(form);
  if (!read.ok) return { errors: read.errors, saved: false };
  const asked = await requestPayment(token, read.phone, amountKes);
  if (!asked.ok) return { errors: {}, saved: false, problem: PAY_PROBLEMS[asked.problem] };
  changed();
  return { errors: {}, saved: true };
}

/** The pretend phone's two buttons. Does nothing unless pretend payments are on. */
export async function answerTestPrompt(token: string, paid: boolean): Promise<void> {
  if (mpesa()?.name !== TEST_PROVIDER) return;
  const order = await getOrderByToken(token);
  const prompt = order && livePrompt(order, new Date());
  if (prompt?.provider !== TEST_PROVIDER) return;
  await settlePayment(prompt.id, paid ? { paid: true, amountKes: prompt.amountKes, receipt: "TEST" } : { paid: false });
  changed();
}
