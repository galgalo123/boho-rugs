"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { attemptLogin, createSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth";

const PROBLEMS = {
  wrong: "That password isn’t right. Try again.",
  blocked: "Too many wrong tries. Wait 15 minutes, then try again.",
  "no-password": "No password has been chosen yet. Run npm run set-password on your computer first.",
};

export type SignInState = { signedIn: boolean; problem?: string };

export async function signIn(_previous: SignInState, form: FormData): Promise<SignInState> {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const result = await attemptLogin(String(form.get("password") ?? ""), address);
  if (result !== "ok") return { signedIn: false, problem: PROBLEMS[result] };

  (await cookies()).set(SESSION_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return { signedIn: true };
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}
