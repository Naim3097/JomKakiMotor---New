import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    // AI crawlers (GPTBot, Google-Extended, PerplexityBot) are deliberately
    // allowed — they only cite catalogues they can crawl (GEO strategy).
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
