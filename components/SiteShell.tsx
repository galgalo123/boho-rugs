import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** What every public page sits inside. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <p className="bg-mist px-5 py-2 text-center text-sm">Design preview. The rugs, names, prices and photos are samples.</p>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
