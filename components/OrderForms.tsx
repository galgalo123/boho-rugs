"use client";

import { useRef, useState } from "react";
import { closeOrder, saveDelivery, saveNewOrder } from "@/app/admin/order-actions";
import type { OrderField } from "@/lib/forms";
import { Field, SaveBar } from "./FormParts";
import { SubmitButton } from "./SubmitButton";
import { useSaveForm } from "./useSaveForm";

export function NewOrderForm() {
  const { state, saved, busy, formProps } = useSaveForm<OrderField>(saveNewOrder);
  const { errors } = state;
  return (
    <form {...formProps} className="space-y-7">
      <Field name="title" label="The rug" hint="The customer sees this, like “Lion rug, 4 × 6 ft”." error={errors.title}>
        {(box) => <input {...box} autoComplete="off" className="field" />}
      </Field>
      <Field name="price" label="Agreed price in KES" hint="Without delivery. The deposit is half of this." error={errors.price}>
        {(box) => <input {...box} inputMode="numeric" autoComplete="off" placeholder="12,000" className="field" />}
      </Field>
      <Field name="delivery" label="Delivery fee in KES" hint="Leave it empty if you don’t know yet. You can add it later." error={errors.delivery}>
        {(box) => <input {...box} inputMode="numeric" autoComplete="off" placeholder="500" className="field" />}
      </Field>
      <Field name="customerName" label="Customer’s name" error={errors.customerName}>
        {(box) => <input {...box} autoComplete="off" className="field" />}
      </Field>
      <Field name="phone" label="Customer’s WhatsApp number" error={errors.phone}>
        {(box) => <input {...box} type="tel" autoComplete="off" placeholder="0712 345 678" className="field" />}
      </Field>
      <Field name="area" label="Delivery area" error={errors.area}>
        {(box) => <input {...box} autoComplete="off" className="field" />}
      </Field>
      <SaveBar label="Make the payment link" busy={busy} saved={saved} problem={state.problem} />
    </form>
  );
}

export function DeliveryForm({ id, fee }: { id: string; fee: number | null }) {
  const { state, saved, busy, formProps } = useSaveForm<"delivery">(saveDelivery.bind(null, id));
  return (
    <form {...formProps}>
      <Field name="delivery" label="Delivery fee in KES" hint="Enter 0 if there isn’t one." error={state.errors.delivery}>
        {(box) => (
          <div className="flex gap-3">
            <input {...box} inputMode="numeric" autoComplete="off" defaultValue={fee?.toLocaleString("en-US") ?? ""} className="field min-w-0" />
            <button type="submit" disabled={busy} className="btn shrink-0 cursor-pointer border-2 border-ink hover:bg-ink hover:text-paper disabled:opacity-60">
              {busy ? "Saving…" : "Save fee"}
            </button>
          </div>
        )}
      </Field>
      <p role="status" className="mt-2 font-semibold">
        {saved && !busy ? "Saved" : ""}
      </p>
      {state.problem && (
        <p role="alert" className="border-l-4 border-yarn pl-3 font-semibold">
          {state.problem}
        </p>
      )}
    </form>
  );
}

export function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const copy = async () => {
    box.current?.select();
    // Phones only allow this on a secure address. Otherwise the link stays selected, ready to copy by hand.
    await navigator.clipboard?.writeText(link).then(() => setCopied(true), () => undefined);
  };
  return (
    <div>
      <label htmlFor="link" className="block font-bold">
        The customer’s private link
      </label>
      <div className="mt-2 flex gap-3">
        <input ref={box} id="link" readOnly value={link} onFocus={(e) => e.target.select()} className="field min-w-0" />
        <button type="button" onClick={copy} className="btn shrink-0 cursor-pointer border-2 border-ink hover:bg-ink hover:text-paper">
          Copy
        </button>
      </div>
      <p role="status" className="mt-2 font-semibold">
        {copied ? "Copied" : ""}
      </p>
    </div>
  );
}

export function CancelOrder({ id, name, effect }: { id: string; name: string; effect: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="min-h-11 cursor-pointer font-bold underline underline-offset-4 hover:text-blue">
        Cancel this order
      </button>
      <dialog ref={dialog} aria-labelledby="cancel-title" className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-xl p-6 backdrop:bg-ink/70">
        <h2 id="cancel-title" className="text-3xl">
          Cancel {name}?
        </h2>
        <p className="mt-3">{effect}</p>
        <form action={closeOrder.bind(null, id)} className="mt-6" onSubmit={() => dialog.current?.close()}>
          <SubmitButton className="btn w-full cursor-pointer bg-ink text-paper hover:bg-soft disabled:opacity-60">Cancel the order</SubmitButton>
        </form>
        <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn mt-3 w-full cursor-pointer border-2 border-ink hover:bg-mist">
          Keep it
        </button>
      </dialog>
    </>
  );
}
