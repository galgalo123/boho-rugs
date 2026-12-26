import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="wrap py-20">
        <h1 className="text-5xl md:text-7xl">This page isn’t made yet</h1>
        <p className="mt-6 max-w-prose">It’s still being tufted. The home page, the shop and the rug pages are ready to look at.</p>
        <Link href="/shop" className="btn mt-8 bg-blue text-paper hover:bg-blue-deep">
          Shop available rugs
        </Link>
      </div>
    </SiteShell>
  );
}
