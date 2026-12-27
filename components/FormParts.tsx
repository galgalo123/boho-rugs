import type { ReactNode } from "react";

/** A label, its hint, the box, and what needs fixing. Give the box the props that `children` receives. */
export function Field(props: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  children: (box: { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}) {
  const { name, label, hint, error } = props;
  const about = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div>
      <label htmlFor={name} className="block font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="text-soft">
          {hint}
        </p>
      )}
      <div className="mt-2">{props.children({ id: name, name, "aria-invalid": error ? true : undefined, "aria-describedby": about })}</div>
      {error && (
        <p id={`${name}-error`} className="mt-2 border-l-4 border-yarn pl-3 font-semibold">
          {error}
        </p>
      )}
    </div>
  );
}

export function SaveBar({ label, busy, saved, problem }: { label: string; busy: boolean; saved: boolean; problem?: string }) {
  return (
    <div className="save-bar sticky bottom-0 z-10 -mx-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t-2 border-ink bg-paper px-5 py-3">
      <button type="submit" disabled={busy} className="btn cursor-pointer bg-blue text-paper hover:bg-blue-deep disabled:opacity-60 max-sm:w-full">
        {busy ? "Saving…" : label}
      </button>
      <p role="status" className="font-semibold">
        {saved && !busy ? "Saved" : ""}
      </p>
      {problem && (
        <p role="alert" className="border-l-4 border-yarn pl-3 font-semibold">
          {problem}
        </p>
      )}
    </div>
  );
}
