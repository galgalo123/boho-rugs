import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

// Private pages wait for the sign-in check instead of showing anything early.
export const instant = false;

export default async function AdminPage() {
  await requireOwner();
  return (
    <div className="wrap py-14 md:py-20">
      <h1 className="text-5xl md:text-7xl">You’re signed in</h1>
      <p className="mt-5 max-w-prose text-lg">Your rug list and the form for adding rugs come next.</p>
      <form action={signOut}>
        <button type="submit" className="btn mt-8 cursor-pointer border-2 border-ink hover:bg-ink hover:text-paper">
          Sign out
        </button>
      </form>
    </div>
  );
}
