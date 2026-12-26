"use client";

import { saveSettingsForm } from "@/app/admin/rug-actions";
import type { Settings } from "@/lib/settings";
import { Field, SaveBar } from "./FormParts";
import { useSaveForm } from "./useSaveForm";

const TEXTS = [
  ["about", "About you", "Who you are and how you make rugs."],
  ["care", "Rug care", "How to clean and look after a rug."],
  ["faq", "Questions and answers", "Things customers ask you often."],
  ["policies", "Policies", "Deposits, refunds, delivery and privacy."],
] as const;

export function SettingsForm({ settings }: { settings: Settings }) {
  const { state, busy, formProps } = useSaveForm(saveSettingsForm);
  return (
    <form {...formProps} className="space-y-7">
      <Field name="whatsappNumber" label="WhatsApp number" hint="Customers’ messages go to this number." error={state.errors.whatsappNumber}>
        {(box) => <input {...box} type="tel" defaultValue={settings.whatsappNumber} autoComplete="tel" className="field" />}
      </Field>
      {TEXTS.map(([name, label, hint]) => (
        <Field key={name} name={name} label={label} hint={hint}>
          {(box) => <textarea {...box} defaultValue={settings[name]} rows={6} className="field" />}
        </Field>
      ))}
      <SaveBar label="Save settings" busy={busy} saved={state.saved} problem={state.problem} />
    </form>
  );
}
