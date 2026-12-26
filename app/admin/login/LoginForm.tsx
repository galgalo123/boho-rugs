"use client";

import { useActionState, useEffect } from "react";
import { signIn } from "../actions";

export function LoginForm() {
  const [{ signedIn, problem }, action, sending] = useActionState(signIn, { signedIn: false });
  const busy = sending || signedIn;

  useEffect(() => {
    // A fresh load. Moving within the app would bring back the signed-out page, which returns here.
    if (signedIn) window.location.replace("/admin");
  }, [signedIn]);

  return (
    <form action={action} className="mt-8">
      <label htmlFor="password" className="block font-bold">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? "problem" : undefined}
        className="mt-2 min-h-13 w-full rounded-xl border-2 border-ink px-4 text-lg"
      />
      {problem && (
        <p id="problem" role="alert" className="mt-3 border-l-4 border-yarn pl-3 font-semibold">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn mt-6 w-full cursor-pointer bg-blue text-paper hover:bg-blue-deep disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
