import type { Rug } from "./rugs";

const READY = 3;
const PAST = 2;

/** Rugs ticked "Show on home page" come first, then the newest. Reserved rugs only fill gaps. */
export function homeRugs(shop: Rug[], gallery: Rug[]): { hero: Rug | undefined; ready: Rug[]; past: Rug[] } {
  const rank = (rug: Rug) => (rug.status === "reserved" ? 2 : 0) + (rug.featured ? 0 : 1);
  const ordered = [...shop].sort((a, b) => rank(a) - rank(b));
  const hero = ordered.find((rug) => rug.photos.length > 0 && rug.status === "for_sale");
  return {
    hero,
    ready: ordered.filter((rug) => rug !== hero).slice(0, READY),
    past: [...gallery].sort((a, b) => rank(a) - rank(b)).slice(0, PAST),
  };
}
