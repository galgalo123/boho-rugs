import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "../actions";

export const metadata: Metadata = { robots: { index: false } };

// Private pages wait for the sign-in check instead of showing anything early.
export const instant = false;

const item = "flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-paper hover:text-ink";

/** Only the menu lives here. Each page and action checks the sign-in itself. */
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="bg-ink text-paper">
        <nav aria-label="Admin" className="mx-auto flex w-full max-w-3xl items-center px-2 py-2">
          <Link href="/admin" className={item}>
            Rugs
          </Link>
          <Link href="/admin/settings" className={item}>
            Settings
          </Link>
          <Link href="/shop" className={item}>
            View shop
          </Link>
          <form action={signOut} className="ml-auto">
            <button type="submit" className={`${item} cursor-pointer`}>
              Sign out
            </button>
          </form>
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 pt-8">
        {children}
      </main>
    </>
  );
}
