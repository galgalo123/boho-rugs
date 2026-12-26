"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";

function ConfirmButton({ name }: { name: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn w-full cursor-pointer bg-ink text-paper hover:bg-soft disabled:opacity-60">
      {pending ? "Deleting…" : `Delete ${name}`}
    </button>
  );
}

export function DeleteRug({ name, remove }: { name: string; remove: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="min-h-11 cursor-pointer font-bold underline underline-offset-4 hover:text-blue">
        Delete this rug
      </button>
      <dialog ref={dialog} aria-labelledby="delete-title" className="m-auto w-[min(26rem,calc(100%-2.5rem))] rounded-xl p-6 backdrop:bg-ink/70">
        <h2 id="delete-title" className="break-words text-3xl">
          Delete {name}?
        </h2>
        <p className="mt-3">Its photos go too, and you can’t get it back. To only take it off the site, choose Hidden instead.</p>
        <form action={remove} className="mt-6">
          <ConfirmButton name={name} />
        </form>
        <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn mt-3 w-full cursor-pointer border-2 border-ink hover:bg-mist">
          Keep it
        </button>
      </dialog>
    </>
  );
}
