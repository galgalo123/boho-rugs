"use client";

import { useState } from "react";

/** Steps to tick off while you do them. A stitch joins each finished step to the next. */
export function TickSteps({ steps }: { steps: string[] }) {
  const [done, setDone] = useState<number[]>([]);
  return (
    <div className="mt-8">
      <ol>
        {steps.map((step, i) => {
          const ticked = done.includes(i);
          return (
            <li key={i} className="relative pb-5 last:pb-0">
              {i < steps.length - 1 && (
                <svg aria-hidden viewBox="0 0 10 100" preserveAspectRatio="none" className="absolute bottom-0 left-[1.05rem] top-9 h-[calc(100%-2.25rem)] w-2.5 overflow-visible">
                  <path d="M5 0V100" stroke="var(--color-rule)" strokeWidth="3" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
                  <path d="M5 0C-2 30 12 65 5 100" fill="none" stroke="var(--color-yarn)" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stitch" data-on={ticked || undefined} />
                </svg>
              )}
              <label className="relative flex cursor-pointer gap-5 text-lg">
                <input type="checkbox" checked={ticked} onChange={() => setDone(ticked ? done.filter((n) => n !== i) : [...done, i])} className="peer sr-only" />
                <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper font-display text-xl font-extrabold leading-none peer-checked:border-yarn peer-checked:bg-yarn peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-blue">
                  {ticked ? (
                    <svg viewBox="0 0 20 20" className="size-6">
                      <path d="M3 11L8 16L17 4" fill="none" stroke="var(--color-paper)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={`max-w-[52ch] pt-1.5 wrap-anywhere ${ticked ? "text-soft" : ""}`}>{step}</span>
              </label>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex min-h-11 items-center gap-5">
        <p role="status" className="font-semibold">
          {done.length === 0 ? "Tick each step as you go." : done.length === steps.length ? "Done. Now let it dry." : `${done.length} of ${steps.length} done`}
        </p>
        {done.length > 0 && (
          <button type="button" onClick={() => setDone([])} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink px-4 font-bold hover:bg-ink hover:text-paper">
            Start again
          </button>
        )}
      </div>
    </div>
  );
}
