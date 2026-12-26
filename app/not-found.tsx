import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/NotFoundMessage";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundMessage />
    </SiteShell>
  );
}
