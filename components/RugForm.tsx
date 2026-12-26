"use client";

import { useState } from "react";
import type { FormState } from "@/app/admin/rug-actions";
import { convertTyped, editableSize, SHAPE_LABELS, STATUS_LABELS, type RugField } from "@/lib/forms";
import type { Rug, Status } from "@/lib/rugs";
import type { Shape, Unit } from "@/lib/size";
import { Field, SaveBar } from "./FormParts";
import { useSaveForm } from "./useSaveForm";

const WHERE: Record<Status, string> = {
  for_sale: "In the shop, ready to buy",
  reserved: "In the shop, marked as held for someone",
  past_work: "In the gallery of finished work",
  hidden: "Only you can see it",
};
const SHAPES = Object.entries(SHAPE_LABELS) as [Shape, string][];
const STATUSES = Object.entries(STATUS_LABELS) as [Status, string][];

type Props = {
  rug?: Omit<Rug, "photos">;
  /** Which saved details this form started from. */
  version?: string;
  button: string;
  save: (previous: FormState<RugField>, form: FormData) => Promise<FormState<RugField>>;
};

/**
 * Next.js keeps recently visited pages alive, boxes and all. When the rug was changed elsewhere since, such as marked
 * sold, the form starts again from the saved details. The owner's own save leaves it as it is.
 */
export function RugForm({ rug, version, button, save }: Props) {
  const { state, saved, busy, formProps } = useSaveForm(save);
  const [shown, setShown] = useState({ version, state, start: 0 });
  if (version !== shown.version) {
    const ownSave = state.version === version && state !== shown.state;
    setShown({ version, state, start: ownSave ? shown.start : shown.start + 1 });
  }

  return (
    <form {...formProps} className="space-y-7">
      {version && <input type="hidden" name="version" value={version} />}
      <RugFields key={shown.start} rug={rug} errors={state.errors} />
      <SaveBar label={button} busy={busy} saved={saved && state.version === version} problem={state.problem} />
    </form>
  );
}

function RugFields({ rug, errors }: { rug: Props["rug"]; errors: FormState<RugField>["errors"] }) {
  const [shape, setShape] = useState<Shape>(rug?.shape ?? "rectangle");
  const [size, setSize] = useState(() => (rug ? editableSize(rug.lengthCm, rug.widthCm) : { unit: "ft" as Unit, length: "", width: "" }));

  const changeUnit = (unit: Unit) => setSize((s) => ({ unit, length: convertTyped(s.length, s.unit, unit), width: convertTyped(s.width, s.unit, unit) }));

  return (
    <>
      <Field name="name" label="Name" error={errors.name}>
        {(box) => <input {...box} defaultValue={rug?.name} autoComplete="off" className="field" />}
      </Field>

      <Field name="price" label="Price in KES" hint="Leave it empty to show “Ask for price”." error={errors.price}>
        {(box) => <input {...box} defaultValue={rug?.priceKes?.toLocaleString("en-US") ?? ""} inputMode="numeric" autoComplete="off" placeholder="12,000" className="field" />}
      </Field>

      <Field name="shape" label="Shape" error={errors.shape}>
        {(box) => (
          <select {...box} value={shape} onChange={(e) => setShape(e.target.value as Shape)} className="field">
            {SHAPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </Field>

      <fieldset>
        <legend className="font-bold">Size</legend>
        <div className="mt-2 inline-flex rounded-xl border-2 border-ink p-0.5">
          {(["ft", "cm"] as const).map((unit) => (
            <label key={unit} className="relative grid min-h-11 min-w-16 cursor-pointer place-items-center rounded-lg font-bold has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue">
              <input type="radio" name="unit" value={unit} checked={size.unit === unit} onChange={() => changeUnit(unit)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
              {unit}
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 items-start gap-4">
          <Field name="length" label={shape === "round" ? "Across" : "Length"} error={errors.length}>
            {(box) => <input {...box} value={size.length} onChange={(e) => setSize({ ...size, length: e.target.value })} inputMode="decimal" autoComplete="off" className="field" />}
          </Field>
          {shape !== "round" && (
            <Field name="width" label="Width" error={errors.width}>
              {(box) => <input {...box} value={size.width} onChange={(e) => setSize({ ...size, width: e.target.value })} inputMode="decimal" autoComplete="off" className="field" />}
            </Field>
          )}
        </div>
      </fieldset>

      <Field name="description" label="Description" hint="What it looks and feels like, in a sentence or two.">
        {(box) => <textarea {...box} defaultValue={rug?.description} rows={4} className="field" />}
      </Field>

      <fieldset>
        <legend className="font-bold">Where it shows</legend>
        <div className="mt-2 divide-y divide-rule rounded-xl border-2 border-ink">
          {STATUSES.map(([value, label]) => (
            <div key={value} className="relative flex min-h-14 items-center gap-3 px-4 py-2">
              <input type="radio" id={value} name="status" value={value} defaultChecked={value === (rug?.status ?? "for_sale")} aria-describedby={`${value}-where`} className="size-5 shrink-0 accent-blue" />
              <div>
                <label htmlFor={value} className="cursor-pointer font-semibold after:absolute after:inset-0">
                  {label}
                </label>
                <p id={`${value}-where`} className="text-soft">
                  {WHERE[value]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
        <input type="checkbox" name="featured" defaultChecked={rug?.featured} className="size-6 accent-blue" />
        Show on home page
      </label>
    </>
  );
}
