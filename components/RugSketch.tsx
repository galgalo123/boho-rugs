"use client";

import { useMemo, useState } from "react";
import { COLOURS, MOST_COLOURS, orderMessage, SHAPES, sketch, type Colour } from "@/lib/sketch";
import { formatSize } from "@/lib/size";
import { whatsappLink } from "@/lib/whatsapp";
import { TuftedRug } from "./TuftedRug";
import { UnitSwitch, useUnit } from "./Units";

const choice = "min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-paper px-3 font-bold text-ink aria-pressed:bg-ink aria-pressed:text-paper";

/** Choose a shape, a size and colours, see them tufted, and send them on WhatsApp with one tap. */
export function RugSketch({ whatsappNumber }: { whatsappNumber: string }) {
  const unit = useUnit();
  const [kind, setKind] = useState(0);
  const [sizeAt, setSizeAt] = useState(1);
  const [colours, setColours] = useState<Colour[]>(["Blue", "White", "Black", "Red"]);
  const { shape, name, sizes } = SHAPES[kind];
  const { lengthCm, widthCm } = sizes[sizeAt];
  const paint = useMemo(
    () =>
      sketch(
        shape,
        lengthCm,
        widthCm,
        colours.map((c) => COLOURS.find(([colour]) => colour === c)![1]),
      ),
    [shape, lengthCm, widthCm, colours],
  );
  const size = formatSize(lengthCm, widthCm, shape, unit);
  const message = orderMessage({ size, shape: name, colours: colours.join(", ") });
  const pick = (colour: Colour) => {
    if (colours.includes(colour)) {
      if (colours.length > 1) setColours(colours.filter((c) => c !== colour));
    } else setColours([...colours, colour].slice(-MOST_COLOURS));
  };

  return (
    <div className="mt-10 grid items-center gap-10 text-center lg:grid-cols-[1fr_minmax(0,27rem)_1fr] lg:gap-8">
      <div className="lg:order-2">
        <TuftedRug paint={paint} label={`A tufted sketch: ${name}, ${size}, in ${colours.join(", ")}`} className="mx-auto max-w-[27rem] cursor-grab" />
      </div>
      <div className="space-y-8 lg:order-1">
        <div role="group" aria-labelledby="sketch-shape">
          <p id="sketch-shape" className="text-lg font-semibold">
            Shape
          </p>
          <div className="mx-auto mt-3 grid max-w-72 grid-cols-2 gap-2">
            {SHAPES.map((s, i) => (
              <button key={s.shape} type="button" aria-pressed={i === kind} onClick={() => setKind(i)} className={choice}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-labelledby="sketch-size">
          <p id="sketch-size" className="text-lg font-semibold">
            Size
          </p>
          <div className="mx-auto mt-3 grid max-w-72 gap-2">
            {sizes.map((s, i) => (
              <button key={i} type="button" aria-pressed={i === sizeAt} onClick={() => setSizeAt(i)} className={choice}>
                {formatSize(s.lengthCm, s.widthCm, shape, unit)}
              </button>
            ))}
          </div>
          <div className="mt-3">
            <UnitSwitch />
          </div>
        </div>
      </div>
      <div role="group" aria-labelledby="sketch-colours" className="lg:order-3">
        <p id="sketch-colours" className="text-lg font-semibold">
          Colours, up to {MOST_COLOURS} here
        </p>
        <div className="mx-auto mt-3 grid w-fit grid-cols-4 gap-3 lg:grid-cols-3">
          {COLOURS.map(([colour, code]) => (
            <button key={colour} type="button" aria-pressed={colours.includes(colour)} onClick={() => pick(colour)} className="group flex w-16 cursor-pointer flex-col items-center gap-1 text-base font-semibold">
              <span aria-hidden className="grid size-13 place-items-center rounded-full border-2 border-ink group-aria-pressed:outline-4 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-ink" style={{ background: code }} />
              {colour}
            </button>
          ))}
        </div>
      </div>
      <div className="lg:order-4 lg:col-span-3">
        <p role="status" className="text-xl font-semibold">
          {name}, {size}, in {colours.join(", ").toLowerCase()}
        </p>
        <a href={whatsappLink(whatsappNumber, message)} target="_blank" rel="noreferrer" className="btn mt-4 bg-blue text-lg text-paper hover:bg-blue-deep max-sm:w-full">
          Send this sketch
        </a>
        <p className="mx-auto mt-4 max-w-[46ch] text-balance text-soft">The pattern only shows your colours. Your own picture goes in its place, and other sizes and colours are fine too.</p>
      </div>
    </div>
  );
}
