import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { isLookOnly } from "./look-only";
import { lookOnlyGallery, lookOnlyRug, lookOnlySettings, lookOnlyShop } from "./look-only-rugs";
import { mpesa } from "./mpesa";
import { getOrderByToken, heldRugs } from "./orders";
import { getBySlug, listGallery, listShop, type Rug } from "./rugs";
import { getSettings, readable } from "./settings";

// What public pages read. Each waits for a real visit, so a sold rug never shows from an old copy,
// and is remembered for that one visit only.
const onVisit = <Args extends unknown[], Result>(read: (...args: Args) => Promise<Result>) =>
  cache(async (...args: Args) => {
    await connection();
    return read(...args);
  });

/** Rugs someone is paying for at this moment. */
export const rugHolds = onVisit(async () => (isLookOnly() ? new Map<string, string>() : heldRugs()));
/** A rug someone is paying for shows as reserved, until they finish or their time runs out. */
const withHold = async (rug: Rug): Promise<Rug> => (rug.status === "for_sale" && (await rugHolds()).has(rug.id) ? { ...rug, status: "reserved" } : rug);

export const shopRugs = onVisit(async () => Promise.all((isLookOnly() ? lookOnlyShop() : await listShop()).map(withHold)));
export const galleryRugs = onVisit(async () => (isLookOnly() ? lookOnlyGallery() : listGallery()));
export const siteSettings = onVisit(async () => (isLookOnly() ? readable(lookOnlySettings()) : getSettings()));
/** Nothing for hidden rugs. */
export const publicRug = onVisit(async (slug: string) => {
  const rug = isLookOnly() ? lookOnlyRug(slug) : await getBySlug(slug);
  return !rug || rug.status === "hidden" ? null : withHold(rug);
});
export const customerOrder = onVisit(getOrderByToken);

/** Whether this site can take payments itself. Without it, customers order on WhatsApp. */
export const canPayHere = () => mpesa() !== null;

/** Sample photos mean the site still shows made-up rugs. */
export const hasSamples = onVisit(async () => {
  const all = (await Promise.all([shopRugs(), galleryRugs()])).flat();
  return all.some((rug) => rug.photos.some((photo) => photo.key.startsWith("samples/")));
});

/** SITE_URL is set when the site goes online. Before that, use whichever address the visitor opened. */
export async function siteUrl(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const sent = await headers();
  return `${sent.get("x-forwarded-proto") ?? "http"}://${sent.get("host") ?? "localhost:3000"}`;
}
