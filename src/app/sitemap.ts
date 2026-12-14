import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { LOCALES, LOCALE_TAG, localePath } from "@/i18n";
import { getAccessories, getMotorcycles, getPosts, getRiderGear } from "@/lib/cms";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [bikes, gear, accessories, posts] = await Promise.all([
    getMotorcycles(),
    getRiderGear(),
    getAccessories(),
    getPosts(),
  ]);

  const staticPages = [
    "",
    "/motorcycles",
    "/rider-gear",
    "/accessories",
    "/smartphone",
    "/sell",
    "/road-tax",
    "/about-us",
    "/faq",
    "/blog",
    "/contact",
    "/disclaimer-notice",
    "/privacy-notice",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const products = [
    ...bikes.map((m) => `/motorcycles/${m.slug}`),
    ...gear.map((g) => `/rider-gear/${g.slug}`),
    ...accessories.map((a) => `/accessories/${a.slug}`),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const postEntries = posts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.updated ?? p.date,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // One entry per page per language, each listing all its translations
  return [...staticPages, ...products, ...postEntries].flatMap((entry) => {
    const path = entry.url.slice(SITE_URL.length) || "/";
    const languages = Object.fromEntries(
      LOCALES.map((l) => [LOCALE_TAG[l], `${SITE_URL}${localePath(l, path)}`])
    );
    return LOCALES.map((l) => ({
      ...entry,
      url: `${SITE_URL}${localePath(l, path)}`,
      alternates: { languages },
    }));
  });
}
