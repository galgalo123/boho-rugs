import type { Metadata } from "next";
import Link from "next/link";
import { RugCard } from "@/components/RugCard";
import { UnitSwitch } from "@/components/Units";
import { shopRugs } from "@/db/sample-rugs";

export const metadata: Metadata = { title: "Shop" };

export default function Shop() {
  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-6xl md:text-8xl">Shop</h1>
        <UnitSwitch />
      </div>
      <p className="mt-4 max-w-[52ch] text-lg">Finished rugs, ready to go. The small square on each one shows its size in a 12 × 12 ft room.</p>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
        {shopRugs.map((rug, i) => (
          <RugCard key={rug.slug} rug={rug} eager={i < 3} sizes="(min-width: 768px) 30vw, 50vw" />
        ))}
      </div>
      <div className="mt-20 flex flex-col items-start gap-6 bg-ink p-8 text-paper md:flex-row md:items-center md:justify-between md:p-12">
        <p className="max-w-[22ch] font-display text-3xl font-extrabold leading-none tracking-tight md:text-5xl">Not seeing yours? We’ll make it.</p>
        <Link href="/custom-order" className="btn bg-paper text-ink hover:bg-blue hover:text-paper">
          Request a custom rug
        </Link>
      </div>
    </div>
  );
}
