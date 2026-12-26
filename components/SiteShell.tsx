import { Suspense, type ReactNode } from "react";
import { SampleNotice } from "./SampleNotice";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** What every public page sits inside. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense>
        <SampleNotice />
      </Suspense>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
