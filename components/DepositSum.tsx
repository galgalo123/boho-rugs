"use client";

import { useState } from "react";

const kes = (n: number) => `KES ${n.toLocaleString("en-KE")}`;
const [LOW, HIGH] = [4000, 60000];

/** Pull the ball of yarn along to see how a price splits into the deposit and the balance. */
export function DepositSum({ percent, price: example, delivery }: { percent: number; price: number; delivery: number }) {
  const [price, setPrice] = useState(example);
  const deposit = Math.round((price * percent) / 100);
  const balance = price - deposit + delivery;
  const low = Math.min(LOW, example);
  const high = Math.max(HIGH, example);
  return (
    <div className="rounded-3xl border-2 border-ink bg-paper p-6 md:p-10">
      <label htmlFor="try-price" className="text-lg font-semibold">
        If your rug costs
      </label>
      <output htmlFor="try-price" className="block font-display text-[clamp(2.4rem,11vw,4.5rem)] font-extrabold leading-none tracking-tight whitespace-nowrap tabular-nums">
        {kes(price)}
      </output>
      <input
        id="try-price"
        type="range"
        min={low}
        max={high}
        step={500}
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
        aria-valuetext={`${kes(price)}: deposit ${kes(deposit)}, balance ${kes(balance)}`}
        className="yarn-range mt-7"
        style={{ "--pulled": (price - low) / (high - low) } as React.CSSProperties}
      />
      <dl className="mt-7 grid gap-5 sm:grid-cols-2">
        <div className="border-t-8 border-yarn pt-3">
          <dt>Deposit, before work starts</dt>
          <dd className="font-display text-4xl font-extrabold leading-tight tracking-tight tabular-nums">{kes(deposit)}</dd>
        </div>
        <div className="border-t-8 border-ink pt-3">
          <dt>Balance, once you’ve seen it finished</dt>
          <dd className="font-display text-4xl font-extrabold leading-tight tracking-tight tabular-nums">{kes(balance)}</dd>
        </div>
      </dl>
      <p className="mt-5 max-w-[58ch] text-base text-soft">
        The balance here includes {kes(delivery)} for delivery as an example. This only shows how the payments split. We price each rug ourselves.
      </p>
    </div>
  );
}
