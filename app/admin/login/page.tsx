import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-md px-5 py-14 md:py-20">
      <h1 className="text-5xl">Sign in</h1>
      <p className="mt-4">This part is only for the owner of Boho Rugs.</p>
      <LoginForm />
    </div>
  );
}
