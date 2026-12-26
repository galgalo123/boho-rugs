import type { MetadataRoute } from "next";
import { galleryRugs, shopRugs, siteUrl } from "@/lib/public";

const PAGES = ["", "/shop", "/gallery", "/custom-order", "/size-guide", "/about", "/care", "/faq", "/policies"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [shop, gallery, site] = await Promise.all([shopRugs(), galleryRugs(), siteUrl()]);
  return [...PAGES, ...[...shop, ...gallery].map((rug) => `/rugs/${rug.slug}`)].map((path) => ({ url: site + path }));
}
