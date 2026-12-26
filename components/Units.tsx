"use client";

import { useSyncExternalStore } from "react";
import { formatSize, type Shape, type Unit } from "@/lib/size";

const EVENT = "boho-unit";
const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
};
const read = (): Unit => (localStorage.getItem("unit") === "cm" ? "cm" : "ft");
export const useUnit = () => useSyncExternalStore(subscribe, read, () => "ft" as Unit);

export function UnitSwitch() {
  const unit = useUnit();
  return (
    <div role="group" aria-label="Show sizes in" className="inline-flex rounded-xl border-2 border-ink p-0.5">
      {(["ft", "cm"] as const).map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={unit === u}
          onClick={() => {
            localStorage.setItem("unit", u);
            window.dispatchEvent(new Event(EVENT));
          }}
          className="min-h-11 min-w-14 cursor-pointer rounded-lg px-3 font-bold aria-pressed:bg-ink aria-pressed:text-paper"
        >
          {u}
        </button>
      ))}
    </div>
  );
}

export function SizeText(props: { lengthCm: number; widthCm: number; shape: Shape }) {
  return <>{formatSize(props.lengthCm, props.widthCm, props.shape, useUnit())}</>;
}
