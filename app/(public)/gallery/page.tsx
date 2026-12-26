import type { Metadata } from "next";
import { CustomInvite } from "@/components/CustomInvite";
import { RugGrid } from "@/components/RugGrid";
import { UnitSwitch } from "@/components/Units";
import { galleryRugs } from "@/lib/public";

export const metadata: Metadata = { title: "Gallery", description: "Rugs we’ve made that already have a home. See one you like and ask for something like it." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Gallery() {
  const rugs = await galleryRugs();
  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-6xl md:text-8xl">Gallery</h1>
        {rugs.length > 0 && <UnitSwitch />}
      </div>
      <p className="mt-4 max-w-[52ch] text-lg">
        {rugs.length > 0 ? "Rugs that already have a home. Open one you like to ask for something like it." : "Our finished rugs will show here once they’ve gone to their new homes."}
      </p>
      {rugs.length > 0 && <RugGrid rugs={rugs} />}
      <CustomInvite title="Want one made for you?" />
    </div>
  );
}
