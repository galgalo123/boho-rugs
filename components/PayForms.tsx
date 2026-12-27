"use client";

import { answerTestPrompt, checkout, pay } from "@/app/(public)/order-actions";
import type { CheckoutField } from "@/lib/forms";
import { formatKes } from "@/lib/size";
import { Field } from "./FormParts";
import { SubmitButton } from "./SubmitButton";
import { useSaveForm } from "./useSaveForm";

const PAY = "btn w-full cursor-pointer bg-blue text-lg text-paper hover:bg-blue-deep disabled:opacity-60";

function Problem({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="border-l-4 border-yarn pl-3 font-semibold">
      {text}
    </p>
  ) : null;
}

/** Who is buying, and where it goes. Sending it holds the rug and asks for the M-Pesa prompt. */
export function CheckoutForm({ rugId, priceKes }: { rugId: string; priceKes: number }) {
  const { state, busy, formProps } = useSaveForm<CheckoutField>(checkout.bind(null, rugId, priceKes));
  return (
    <form {...formProps} className="space-y-6">
      <Field name="customerName" label="Your name" error={state.errors.customerName}>
        {(box) => <input {...box} autoComplete="name" className="field" />}
      </Field>
      <Field name="phone" label="M-Pesa number" hint="We’ll send the payment prompt here." error={state.errors.phone}>
        {(box) => <input {...box} type="tel" autoComplete="tel-national" placeholder="0712 345 678" className="field" />}
      </Field>
      <Field name="area" label="Where should we deliver?" hint="Your town and estate, or a landmark." error={state.errors.area}>
        {(box) => <input {...box} autoComplete="street-address" className="field" />}
      </Field>
      <Problem text={state.problem} />
      <button type="submit" disabled={busy} className={PAY}>
        {busy ? "Sending the prompt…" : `Pay ${formatKes(priceKes)} with M-Pesa`}
      </button>
    </form>
  );
}

/** One number and one button, so it is quick at the door. */
export function PayForm({ token, amountKes, phone }: { token: string; amountKes: number; phone: string }) {
  const { state, busy, formProps } = useSaveForm<"phone">(pay.bind(null, token, amountKes));
  return (
    <form {...formProps} className="space-y-6">
      <Field name="phone" label="M-Pesa number" hint="We’ll send the payment prompt here." error={state.errors.phone}>
        {(box) => <input {...box} type="tel" autoComplete="tel-national" defaultValue={phone} className="field" />}
      </Field>
      <Problem text={state.problem} />
      <button type="submit" disabled={busy} className={PAY}>
        {busy ? "Sending the prompt…" : `Pay ${formatKes(amountKes)} with M-Pesa`}
      </button>
    </form>
  );
}

/** Stands in for the customer's own phone while payments are only being tried out. */
export function TestPhone({ token, amountKes }: { token: string; amountKes: number }) {
  return (
    <section aria-labelledby="test-phone" className="rounded-xl border-2 border-dashed border-ink p-5">
      <h2 id="test-phone" className="text-2xl">
        Test payment
      </h2>
      <p className="mt-2">No prompt was sent and no money moves. Choose what the customer does on their phone.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <form action={answerTestPrompt.bind(null, token, true)}>
          <SubmitButton className="btn w-full cursor-pointer bg-ink text-paper hover:bg-soft disabled:opacity-60">Pay {formatKes(amountKes)}</SubmitButton>
        </form>
        <form action={answerTestPrompt.bind(null, token, false)}>
          <SubmitButton className="btn w-full cursor-pointer border-2 border-ink hover:bg-mist disabled:opacity-60">Cancel the prompt</SubmitButton>
        </form>
      </div>
    </section>
  );
}
