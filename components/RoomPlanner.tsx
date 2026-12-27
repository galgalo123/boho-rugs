"use client";

import { useState } from "react";
import { convertTyped, SHAPE_LABELS } from "@/lib/forms";
import { BIGGEST, COMMON_SIZES, fitRug, longFirst, ROOMS, type Box, type RoomKind } from "@/lib/room";
import { formatSize, parseLength, type Shape, type Unit } from "@/lib/size";
import { Field } from "./FormParts";
import { RoomView } from "./RoomView";
import { UnitSwitch, useUnit } from "./Units";

/** What someone typed, and the unit they typed it in. */
type Typed = { text: string; unit: Unit };
type Sides = "roomLength" | "roomWidth" | "rugLength" | "rugWidth";

const fromCm = (cm: number): Typed => ({ text: String(Math.round(cm * 100) / 100), unit: "cm" });
const cmOf = (typed: Typed) => {
  const size = parseLength(typed.text, typed.unit);
  return size.ok ? size.cm : null;
};
const problem = (typed: Typed) => {
  const size = parseLength(typed.text, typed.unit);
  return size.ok ? undefined : size.message;
};

export function RoomPlanner({ start }: { start: Box & { shape: Shape } }) {
  const unit = useUnit();
  const [kind, setKind] = useState<RoomKind>("bedroom");
  const [shape, setShape] = useState(start.shape);
  const [typed, setTyped] = useState<Record<Sides, Typed>>({
    roomLength: fromCm(ROOMS.bedroom.room.lengthCm),
    roomWidth: fromCm(ROOMS.bedroom.room.widthCm),
    rugLength: fromCm(start.lengthCm),
    rugWidth: fromCm(start.widthCm),
  });
  // The last sizes that made sense, so the drawing stays while someone is typing.
  const [drawn, setDrawn] = useState<{ room: Box; rug: Box }>({ room: ROOMS.bedroom.room, rug: start });

  function update(changes: Partial<Record<Sides, Typed>>, nextShape = shape) {
    const next = { ...typed, ...changes };
    setTyped(next);
    const [roomL, roomW, rugL] = [cmOf(next.roomLength), cmOf(next.roomWidth), cmOf(next.rugLength)];
    const rugW = nextShape === "round" ? rugL : cmOf(next.rugWidth);
    setDrawn({
      room: roomL && roomW ? { lengthCm: roomL, widthCm: roomW } : drawn.room,
      rug: rugL && rugW ? { lengthCm: rugL, widthCm: rugW } : drawn.rug,
    });
  }

  const room = longFirst(drawn.room);
  const rug = longFirst(drawn.rug);
  const fit = fitRug(room, rug, shape);
  const gap = (cm: number) => formatSize(cm, cm, "round", unit).replace(" round", "");

  const box = (side: Sides, label: string) => (
    <Field name={side} label={label} error={problem(typed[side])}>
      {(props) => (
        <input
          {...props}
          value={convertTyped(typed[side].text, typed[side].unit, unit)}
          onChange={(e) => update({ [side]: { text: e.target.value, unit } })}
          inputMode="decimal"
          autoComplete="off"
          className="field"
        />
      )}
    </Field>
  );

  return (
    <>
      <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-12 md:gap-12">
        <div data-room className="z-10 -mx-5 border-b-2 border-ink bg-paper px-5 pb-3 pt-2 max-md:[@media(min-height:640px)]:sticky max-md:top-(--bar) max-md:transition-[top] motion-reduce:transition-none md:col-span-7 md:mx-0 md:border-0 md:p-0">
          <RoomView kind={kind} room={room} rug={rug} shape={shape} unit={unit} className="mx-auto max-h-[27dvh] w-full md:max-h-[34rem]" />
          <p role="status" className="mt-2 leading-snug md:mt-5 md:text-lg">
            {fit.fits ? (
              <>
                <b>
                  Covers {shape === "irregular" && "up to "}
                  {fit.coveragePercent}% of the floor.
                </b>{" "}
                That leaves {gap(fit.gapLengthCm)} of floor on the left and right, and {gap(fit.gapWidthCm)} at the top and bottom.
              </>
            ) : (
              <b className="block border-l-4 border-yarn pl-3">This rug is too big for this room. Try a smaller one.</b>
            )}
          </p>
        </div>

        <div className="space-y-8 md:col-span-5">
          <UnitSwitch />
          <fieldset>
            <legend className="font-display text-2xl font-extrabold tracking-tight">Your room</legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(Object.keys(ROOMS) as RoomKind[]).map((k) => (
                <label key={k} className="relative grid min-h-12 cursor-pointer place-items-center rounded-lg border-2 border-ink px-1 text-center font-semibold leading-tight has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue">
                  <input
                    type="radio"
                    name="room"
                    checked={kind === k}
                    onChange={() => {
                      setKind(k);
                      update({ roomLength: fromCm(ROOMS[k].room.lengthCm), roomWidth: fromCm(ROOMS[k].room.widthCm) });
                    }}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  {ROOMS[k].label}
                </label>
              ))}
            </div>
            <p className="mt-3 text-soft">Drawn with {ROOMS[kind].furniture}.</p>
            <div className="mt-4 grid grid-cols-2 items-start gap-4">
              {box("roomLength", "Room length")}
              {box("roomWidth", "Room width")}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl font-extrabold tracking-tight">Your rug</legend>
            <div className="mt-3">
              <Field name="shape" label="Shape">
                {(props) => (
                  <select
                    {...props}
                    value={shape}
                    onChange={(e) => {
                      const next = e.target.value as Shape;
                      setShape(next);
                      update({}, next);
                    }}
                    className="field"
                  >
                    {Object.entries(SHAPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
            <div className="mt-4 grid grid-cols-2 items-start gap-4">
              {box("rugLength", shape === "round" ? "Rug, across" : "Rug length")}
              {shape !== "round" && box("rugWidth", "Rug width")}
            </div>
            <p className="mt-3 text-soft">The biggest custom rug we can make is {formatSize(BIGGEST.lengthCm, BIGGEST.widthCm, "rectangle", unit)}.</p>
          </fieldset>
        </div>
      </div>

      <section className="mt-20" aria-labelledby="common">
        <h2 id="common" className="text-4xl md:text-6xl">
          Common sizes
        </h2>
        <p className="mt-4 text-lg">Pick one to see it in the room above.</p>
        <ul className="mt-6 divide-y-2 divide-ink border-y-2 border-ink">
          {COMMON_SIZES.map(({ length, width, goodFor }) => {
            const inFeet = `${length} × ${width} ft`;
            const [l, w] = [parseLength(String(length), "ft"), parseLength(String(width), "ft")];
            return (
              <li key={inFeet} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-3 md:grid-cols-[10rem_10rem_1fr_auto]">
                <p className="font-display text-2xl font-extrabold tracking-tight">{inFeet}</p>
                <p className="text-soft max-md:row-start-2">{l.ok && w.ok && formatSize(l.cm, w.cm, "rectangle", "cm")}</p>
                <p className="max-md:row-start-3">{goodFor}</p>
                <button
                  type="button"
                  onClick={() => {
                    const next = shape === "round" ? "rectangle" : shape;
                    setShape(next);
                    update({ rugLength: { text: String(length), unit: "ft" }, rugWidth: { text: String(width), unit: "ft" } }, next);
                    document.getElementById("main")?.scrollIntoView();
                  }}
                  className="btn cursor-pointer border-2 border-ink hover:bg-ink hover:text-paper max-md:row-span-3 max-md:row-start-1 max-md:col-start-2"
                >
                  Try<span className="sr-only"> {inFeet}</span><span aria-hidden>&nbsp;it</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
