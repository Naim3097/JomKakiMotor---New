/**
 * Site languages. English is served at the plain address (/motorcycles);
 * Bahasa Malaysia under /ms (/ms/motorcycles). src/proxy.ts maps the plain
 * addresses onto the [lang] route segment internally.
 */
export const LOCALES = ["en", "ms"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** BCP 47 tags for <html lang>, hreflang and Open Graph. */
export const LOCALE_TAG: Record<Locale, string> = { en: "en-MY", ms: "ms-MY" };
export const OG_LOCALE: Record<Locale, string> = { en: "en_MY", ms: "ms_MY" };
export const LOCALE_NAME: Record<Locale, string> = { en: "English", ms: "Bahasa Malaysia" };

export function isLocale(v: string | undefined): v is Locale {
  return (LOCALES as readonly string[]).includes(v ?? "");
}

/** "/faq" in the given language: "/faq" (en) or "/ms/faq" (ms). */
export function localePath(lang: Locale, path: string): string {
  if (lang === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/**
 * A link typed in the CMS, for the given language: site paths ("/sell")
 * follow the visitor's language, full addresses stay as typed.
 */
export function localeHref(lang: Locale, href: string): string {
  return href.startsWith("/") && !href.startsWith("//") ? localePath(lang, href) : href;
}

/** The language-neutral path of a browser pathname: "/ms/faq" → "/faq". */
export function stripLocale(pathname: string): string {
  for (const l of LOCALES) {
    if (l === DEFAULT_LOCALE) continue;
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** The language of a browser pathname. */
export function localeOf(pathname: string): Locale {
  for (const l of LOCALES) {
    if (l !== DEFAULT_LOCALE && (pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return l;
  }
  return DEFAULT_LOCALE;
}
