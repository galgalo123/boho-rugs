"use client";

import { useRef, useState } from "react";
import { stainColour } from "@/lib/tufts";
import { TuftedRug, type RugHandle, type StainNews } from "./TuftedRug";

const SAYS: Record<StainNews | "start", string> = {
  start: "Tap the mark to lift it off this rug.",
  dabbed: "That’s it. Keep dabbing.",
  rubbed: "Rubbing spreads it. Tap instead.",
  clean: "All clean.",
};

/** Choose what got on the rug, read what to do, and practise on a small one. */
export function StainPicker({ marks }: { marks: [string, string][] }) {
  const [chosen, setChosen] = useState(0);
  const [round, setRound] = useState(0);
  const [news, setNews] = useState<StainNews | "start">("start");
  const rug = useRef<RugHandle>(null);
  const [label, advice] = marks[chosen];
  const again = () => {
    setRound(round + 1);
    setNews("start");
  };

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-center">
      <div className="md:col-span-6">
        <fieldset>
          <legend className="text-lg font-semibold">What got on it?</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {marks.map(([name], i) => (
              <label key={name} className="flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-paper px-4 font-bold has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue">
                <input
                  type="radio"
                  name="mark"
                  checked={i === chosen}
                  onChange={() => {
                    setChosen(i);
                    again();
                  }}
                  className="sr-only"
                />
                <span aria-hidden className="size-5 rounded-[60%_40%_55%_45%]" style={{ background: stainColour(name) }} />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
        <p aria-live="polite" className="mt-7 min-h-[7.5rem] max-w-[36ch] text-2xl font-semibold leading-snug wrap-anywhere md:min-h-[9rem]">
          {advice}
        </p>
      </div>
      <div className="md:col-span-5 md:col-start-8">
        <TuftedRug design="waves" label={`A small tufted rug with a mark on it: ${label}`} stain={stainColour(label)} round={round} onStain={setNews} handleRef={rug} className="mx-auto max-w-[26rem] cursor-pointer" />
        <div className="mt-3 flex min-h-13 flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <p role="status" className="font-semibold">{SAYS[news]}</p>
          <button type="button" onClick={() => (news === "clean" ? again() : rug.current?.dab())} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink px-4 font-bold hover:bg-ink hover:text-paper">
            {news === "clean" ? "Spill it again" : "Dab it for me"}
          </button>
        </div>
      </div>
    </div>
  );
}
