import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { TopBar } from "@/components/TopBar";
import { signOut } from "../actions";

export const metadata: Metadata = { robots: { index: false } };

// Private pages wait for the sign-in check instead of showing anything early.
export const instant = false;

const item = "flex min-h-11 items-center whitespace-nowrap rounded-lg px-1.5 font-semibold max-sm:text-[0.95rem] sm:px-3 hover:bg-paper hover:text-ink";

/** Only the menu lives here. Each page and action checks the sign-in itself. */
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar className="relative bg-ink text-paper">
        <nav aria-label="Admin" className="mx-auto flex w-full max-w-3xl items-center px-2 py-2">
          <Link href="/admin" className={item}>
            Rugs
          </Link>
          <Link href="/admin/orders" className={item}>
            Orders
          </Link>
          <Link href="/admin/settings" className={item}>
            Settings
          </Link>
          <Link href="/shop" className={item}>
            <span className="max-sm:sr-only">View&nbsp;</span>
            <span className="max-sm:capitalize">shop</span>
          </Link>
          <form action={signOut} className="ml-auto">
            <button type="submit" className={`${item} cursor-pointer`}>
              Sign out
            </button>
          </form>
        </nav>
      </TopBar>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 pb-20 pt-8">
        {children}
      </main>
    </>
  );
}
