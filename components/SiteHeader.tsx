import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  ["Shop", "/shop"],
  ["Gallery", "/gallery"],
  ["Custom order", "/custom-order"],
  ["Size guide", "/size-guide"],
  ["About", "/about"],
] as const;

export function SiteHeader() {
  return (
    <header className="relative z-40 bg-paper">
      <div className="wrap flex items-center justify-between py-3">
        <Link href="/" aria-label="Boho Rugs home" className="rounded-full">
          <Logo size={92} />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-1">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center rounded-lg px-4 font-semibold hover:bg-mist">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <details className="group md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg bg-ink px-5 font-bold text-paper [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span>
            <span className="hidden group-open:inline">Close</span>
          </summary>
          <nav aria-label="Main" className="absolute inset-x-0 top-full border-y-2 border-ink bg-paper">
            <ul className="wrap py-3">
              {links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="flex min-h-14 items-center font-display text-3xl font-extrabold tracking-tight">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
