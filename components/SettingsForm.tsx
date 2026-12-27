"use client";

import { useState } from "react";
import { saveSettingsForm } from "@/app/admin/rug-actions";
import { DRAFTS, isUnfinished, type PageText } from "@/lib/content";
import type { Settings } from "@/lib/settings";
import { Field, SaveBar } from "./FormParts";
import { useSaveForm } from "./useSaveForm";

const TEXTS: [PageText, string, string][] = [
  ["about", "About you", "Who you are and how you make rugs."],
  ["care", "Rug care", "How to clean and look after a rug."],
  ["faq", "Questions and answers", "Things customers ask you often."],
  ["policies", "Policies", "Deposits, refunds, delivery and privacy."],
];

function PageTextField({ name, label, hint, saved }: { name: PageText; label: string; hint: string; saved: string }) {
  const [text, setText] = useState(saved);
  const gaps = text.trim() !== "" && isUnfinished(text);
  return (
    <div>
      <Field name={name} label={label} hint={hint}>
        {(box) => <textarea {...box} value={text} onChange={(e) => setText(e.target.value)} rows={text ? 12 : 4} className="field" />}
      </Field>
      {gaps && (
        <p className="mt-2 border-l-4 border-yarn pl-3 font-semibold">
          {name === "faq" ? "Questions with [brackets] in the answer aren’t on the site yet. Fill in or remove those parts first." : `${label} isn’t on the site yet. Fill in or remove the parts in [brackets] first.`}
        </p>
      )}
      {!text.trim() && (
        <button type="button" onClick={() => setText(DRAFTS[name])} className="min-h-11 cursor-pointer font-bold text-blue underline underline-offset-4">
          Use our draft<span className="sr-only"> for {label}</span>
        </button>
      )}
    </div>
  );
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const { state, saved, busy, formProps } = useSaveForm(saveSettingsForm);
  return (
    <form {...formProps} className="space-y-7">
      <Field name="whatsappNumber" label="WhatsApp number" hint="Customers’ messages go to this number." error={state.errors.whatsappNumber}>
        {(box) => <input {...box} type="tel" defaultValue={settings.whatsappNumber} autoComplete="tel" className="field" />}
      </Field>
      {TEXTS.map(([name, label, hint]) => (
        <PageTextField key={name} name={name} label={label} hint={hint} saved={settings[name]} />
      ))}
      <SaveBar label="Save settings" busy={busy} saved={saved} problem={state.problem} />
    </form>
  );
}
