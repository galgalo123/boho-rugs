import saved from "@/look-only/rugs.json";
import type { Rug, Status } from "./rugs";
import type { Settings } from "./settings";
import type { Shape } from "./size";

const rugs: Rug[] = saved.rugs.map((rug) => ({ ...rug, status: rug.status as Status, shape: rug.shape as Shape }));

export const lookOnlyShop = () => rugs.filter((rug) => rug.status === "for_sale" || rug.status === "reserved");
export const lookOnlyGallery = () => rugs.filter((rug) => rug.status === "past_work");
export const lookOnlyRug = (slug: string) => rugs.find((rug) => rug.slug === slug) ?? null;
/** An empty text means our own draft. */
export const lookOnlySettings = (): Settings => saved.settings;
