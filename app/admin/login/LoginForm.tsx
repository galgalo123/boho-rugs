"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export function LoginForm() {
  const [problem, action, busy] = useActionState(signIn, null);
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
