import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// /admin n'est pas listée ici : elle porte déjà « noindex », qu'un robot bloqué ne lirait pas.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", site.url).href,
  };
}
