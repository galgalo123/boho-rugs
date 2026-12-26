import Link from "next/link";
import { Logo } from "./Logo";

const SOCIALS = [
  ["Instagram", "https://www.instagram.com/bohorugs.ke/"],
  ["TikTok", "https://www.tiktok.com/@bohorugs.ke"],
];

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink">
      <div className="wrap flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <Logo size={110} />
          <div>
            <p className="font-semibold">
              Hand-tufted rugs
              <br />
              est. 12.09.25
            </p>
            <ul aria-label="Follow us" className="mt-1 flex gap-x-5">
              {SOCIALS.map(([label, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener" className="flex min-h-11 items-center font-bold text-blue underline underline-offset-4 hover:text-blue-deep">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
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
