"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Cannot be tapped twice while the first tap is still being saved. */
export function SubmitButton({ className, children }: { className: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {children}
    </button>
  );
}
