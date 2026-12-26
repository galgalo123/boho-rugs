import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";

// Pages wait for the current rugs instead of showing an empty frame first.
export const instant = false;

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
