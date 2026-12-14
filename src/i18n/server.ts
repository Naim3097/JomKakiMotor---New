import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, LOCALE_TAG, OG_LOCALE, isLocale, localePath, type Locale } from "./config";

/** The page's language from its route params; unknown values are a 404. */
export async function resolveLang(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}

/** Both languages, for generateStaticParams. */
export function langParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/**
 * Canonical and hreflang links for a page that exists in every language.
 * `path` is the language-neutral path, e.g. "/faq".
 */
export function alternates(lang: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [LOCALE_TAG[l], localePath(l, path)])),
      "x-default": path,
    },
  };
}

/** Title, description, canonical, hreflang and Open Graph locale in one go. */
export function pageMetadata(
  lang: Locale,
  path: string,
  meta: Omit<Metadata, "alternates">
): Metadata {
  return {
    ...meta,
    alternates: alternates(lang, path),
    openGraph: {
      ...(meta.openGraph ?? {}),
      locale: OG_LOCALE[lang],
      alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
    },
  };
}
