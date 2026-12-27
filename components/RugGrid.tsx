import type { Rug } from "@/lib/rugs";
import { RugCard } from "./RugCard";

const ROW = "relative flex flex-wrap justify-center gap-x-4 md:gap-x-8";
const CARD = "w-[calc(50%-0.5rem)] md:w-[calc((100%-4rem)/3)]";

/** Past rugs, pegged to the thread like washing. They sway when you touch them. */
export function HangingRugs({ rugs }: { rugs: Rug[] }) {
  return (
    <div data-thread="line" className={`mt-28 gap-y-32 ${ROW}`}>
      {rugs.map((rug, i) => (
        <div key={rug.id} className={`hanging relative pt-5 ${CARD}`}>
          <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-12 w-3.5 -translate-x-1/2 rounded-sm bg-ink shadow-[inset_0_-1.1rem_0_-0.9rem_#fff]" />
          <RugCard rug={rug} heading="h2" eager={i < 3} sizes="(min-width: 768px) 30vw, 50vw" />
        </div>
      ))}
    </div>
  );
}

export const cardsFor = (rugs: Rug[]) =>
  rugs.map((rug, i) => ({ id: rug.id, shape: rug.shape, card: <RugCard rug={rug} heading="h2" eager={i < 3} sizes="(min-width: 768px) 30vw, 50vw" /> }));
export const SHELF = { row: ROW, card: CARD };
