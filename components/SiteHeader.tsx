import Link from "next/link";
import { Logo } from "./Logo";
import { PhoneMenu } from "./PhoneMenu";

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
        <PhoneMenu links={links} />
      </div>
    </header>
  );
}
