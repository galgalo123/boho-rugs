import Link from "next/link";
import { Logo } from "./Logo";
import { PhoneMenu } from "./PhoneMenu";
import { TopBar } from "./TopBar";

const links = [
  ["Shop", "/shop"],
  ["Gallery", "/gallery"],
  ["Custom order", "/custom-order"],
  ["Size guide", "/size-guide"],
  ["About", "/about"],
  ["Rug care", "/care"],
  ["Questions", "/faq"],
  ["Policies", "/policies"],
] as const;

export function SiteHeader() {
  return (
    <TopBar className="site-bar relative z-40 bg-paper" joinsAt={26}>
      <div className="wrap flex items-center justify-between py-3">
        <Link href="/" aria-label="Boho Rugs home" className="rounded-full">
          <Logo size={92} />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex xl:gap-1">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 font-semibold hover:bg-mist xl:px-4">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <PhoneMenu links={links} />
      </div>
    </TopBar>
  );
}
