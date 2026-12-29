import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { getContent } from "@/lib/content";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, team } = await getContent();
  return [
    "/",
    "/solutions",
    ...products.map((p) => `/solutions/${p.slug}`),
    "/services",
    "/a-propos",
    ...team.map((m) => `/equipe/${m.slug}`),
    "/proposer",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
    "/conditions",
  ].map((path) => ({ url: new URL(path, site.url).href }));
}
