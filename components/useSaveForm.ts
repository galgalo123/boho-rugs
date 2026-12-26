"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import type { FormState } from "@/app/admin/rug-actions";

const DROPPED = "That didn’t save. Check your connection, then try again.";

/** Sends a form without emptying it, and moves to the first box that needs fixing. */
export function useSaveForm<Field extends string>(save: (previous: FormState<Field>, form: FormData) => Promise<FormState<Field>>) {
  const form = useRef<HTMLFormElement>(null);
  const [edited, setEdited] = useState(false);
  const [state, send, busy] = useActionState<FormState<Field>, FormData>(
    async (previous, data) => {
      if (!navigator.onLine) return { errors: {}, saved: false, problem: DROPPED };
      try {
        return await save(previous, data);
      } catch (error) {
        unstable_rethrow(error); // Moving to another page also arrives here.
        return { errors: {}, saved: false, problem: DROPPED };
      }
    },
    { errors: {}, saved: false },
  );

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  return {
    state,
    saved: state.saved && !edited,
    busy,
    formProps: {
      ref: form,
      noValidate: true,
      onChange: () => setEdited(true),
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setEdited(false);
        startTransition(() => send(data));
      },
    },
  };
}
