import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-md px-5 py-6 md:py-14">
      <Link href="/" aria-label="Boho Rugs home" className="inline-block rounded-full">
        <Logo size={92} />
      </Link>
      <h1 className="mt-8 text-5xl">Sign in</h1>
      <p className="mt-4">This part is only for the owner of Boho Rugs.</p>
      <LoginForm />
    </main>
  );
}
