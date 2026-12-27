"use client";

import Link from "next/link";
import { useRef } from "react";

/** Slides in from the right on phones and tablets. The browser's own dialog keeps focus inside and closes on Escape or Back. */
export function PhoneMenu({ links }: { links: readonly (readonly [string, string])[] }) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()} className="flex min-h-11 cursor-pointer items-center rounded-lg bg-ink px-5 font-bold text-paper lg:hidden">
        Menu
      </button>
      {/* A tap that lands on the dialog itself, not on what is inside it, is a tap outside the panel. */}
      <dialog ref={menu} aria-label="Menu" onClick={(event) => event.target === event.currentTarget && close()} className="side-menu">
        <div className="flex min-h-full flex-col p-5">
          <button type="button" onClick={close} className="min-h-11 cursor-pointer self-end rounded-lg border-2 border-ink px-5 font-bold">
            Close
          </button>
          <nav aria-label="Main" className="mt-6">
            <ul>
              {links.map(([label, href]) => (
                <li key={href} className="border-b border-rule">
                  <Link href={href} onClick={close} className="flex min-h-14 items-center font-display text-2xl font-extrabold tracking-tight">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
