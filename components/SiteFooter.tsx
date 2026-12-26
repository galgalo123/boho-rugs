import Link from "next/link";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="wrap flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <Logo size={110} />
          <p className="font-semibold">
            Hand-tufted rugs
            <br />
            est. 12.09.25
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
            {[
              ["Shop", "/shop"],
              ["Gallery", "/gallery"],
              ["Custom order", "/custom-order"],
              ["Rug care", "/care"],
              ["Questions", "/faq"],
              ["Policies", "/policies"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
