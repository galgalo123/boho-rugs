"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Shape } from "@/lib/size";
import { UnitSwitch } from "./Units";

const SHAPES: [Shape, string][] = [
  ["rectangle", "Rectangle"],
  ["round", "Round"],
  ["runner", "Runner"],
  ["irregular", "Cut to shape"],
];

/** Starts rolled up when it is further down the page, and rolls out once as you reach it. */
function RollsOut({ className, children }: { className: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.roll = "up";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.roll = "out";
        seen.disconnect();
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      delete el.dataset.roll;
    };
  }, []);
  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}

/** The shop's rugs, with a way to see only one shape. */
export function RugShelf({ rugs, className, cardClass }: { rugs: { id: string; shape: Shape; card: ReactNode }[]; className: string; cardClass: string }) {
  const [only, setOnly] = useState<Shape | null>(null);
  const shapes = SHAPES.filter(([shape]) => rugs.some((rug) => rug.shape === shape));
  const shown = rugs.filter((rug) => !only || rug.shape === only);
  const choices: [Shape | null, string][] = [[null, "All"], ...shapes];

  return (
    <>
      <div className="mt-8 flex flex-col items-center gap-5">
        {shapes.length > 1 && (
          <div role="group" aria-label="Show shapes" className="flex flex-wrap justify-center gap-2">
            {choices.map(([shape, name]) => (
              <button key={name} type="button" aria-pressed={only === shape} onClick={() => setOnly(shape)} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-paper px-4 font-bold aria-pressed:bg-ink aria-pressed:text-paper">
                {name}
              </button>
            ))}
          </div>
        )}
        <UnitSwitch />
        <p role="status" className="sr-only">
          {shown.length === 1 ? "1 rug" : `${shown.length} rugs`}
        </p>
      </div>
      <div data-thread="rows" className={`mt-14 gap-y-14 md:gap-y-20 ${className}`}>
        {shown.map((rug) => (
          <RollsOut key={rug.id} className={cardClass}>
            {rug.card}
          </RollsOut>
        ))}
      </div>
    </>
  );
}
