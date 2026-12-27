import type { Metadata } from "next";
import { CustomInvite } from "@/components/CustomInvite";
import { PictureHero } from "@/components/PictureHero";
import { cardsFor, SHELF } from "@/components/RugGrid";
import { RugShelf } from "@/components/RugShelf";
import { YarnTrail } from "@/components/YarnTrail";
import { shopRugs } from "@/lib/public";

export const metadata: Metadata = { title: "Shop", description: "Hand-tufted rugs that are finished and ready to buy. Each one is one of one." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Shop() {
  const rugs = await shopRugs();
  return (
    <YarnTrail>
      <div className="wrap pb-24">
        <PictureHero title="Shop" picture="bag">
          <p className="max-w-[46ch] text-balance text-lg">
            {rugs.length > 0 ? "Finished rugs, ready to go. The small square on each one shows its size in a 12 × 12 ft room." : "Every rug has found a home. New ones are on the way, or we can make one just for you."}
          </p>
        </PictureHero>
        {rugs.length > 0 && <RugShelf rugs={cardsFor(rugs)} className={SHELF.row} cardClass={SHELF.card} />}
        <CustomInvite title={rugs.length > 0 ? "Not seeing yours? We’ll make it." : "Send us a picture. We’ll make it a rug."} />
      </div>
    </YarnTrail>
  );
}
