import type { Metadata } from "next";
import { CustomInvite } from "@/components/CustomInvite";
import { RugGrid } from "@/components/RugGrid";
import { UnitSwitch } from "@/components/Units";
import { shopRugs } from "@/lib/public";

export const metadata: Metadata = { title: "Shop", description: "Hand-tufted rugs that are finished and ready to buy. Each one is one of one." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Shop() {
  const rugs = await shopRugs();
  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-6xl md:text-8xl">Shop</h1>
        {rugs.length > 0 && <UnitSwitch />}
      </div>
      {rugs.length > 0 ? (
        <>
          <p className="mt-4 max-w-[52ch] text-lg">Finished rugs, ready to go. The small square on each one shows its size in a 12 × 12 ft room.</p>
          <RugGrid rugs={rugs} />
          <CustomInvite title="Not seeing yours? We’ll make it." />
        </>
      ) : (
        <>
          <p className="mt-4 max-w-[52ch] text-lg">Every rug has found a home. New ones are on the way, or we can make one just for you.</p>
          <CustomInvite title="Send us a picture. We’ll make it a rug." />
        </>
      )}
    </div>
  );
}
