import type { Metadata } from "next";
import { CustomInvite } from "@/components/CustomInvite";
import { PictureHero } from "@/components/PictureHero";
import { HangingRugs } from "@/components/RugGrid";
import { UnitSwitch } from "@/components/Units";
import { YarnTrail } from "@/components/YarnTrail";
import { galleryRugs } from "@/lib/public";

export const metadata: Metadata = { title: "Gallery", description: "Rugs we’ve made that already have a home. See one you like and ask for something like it." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Gallery() {
  const rugs = await galleryRugs();
  return (
    <YarnTrail>
      <div className="wrap pb-24">
        <PictureHero title="Gallery" picture="frame">
          <p className="max-w-[46ch] text-balance text-lg">
            {rugs.length > 0 ? "Rugs that already have a home. Open one you like to ask for something like it." : "Our finished rugs will show here once they’ve gone to their new homes."}
          </p>
          {rugs.length > 0 && (
            <div className="mt-6">
              <UnitSwitch />
            </div>
          )}
        </PictureHero>
        {rugs.length > 0 && <HangingRugs rugs={rugs} />}
        <CustomInvite title="Want one made for you?" />
      </div>
    </YarnTrail>
  );
}
