"use client";

import { createContext, useContext, useMemo } from "react";
import { fmt, localePath, type Dictionary, type Locale } from "@/i18n";

type I18n = {
  lang: Locale;
  /** The whole dictionary: t.common.nav.home, t.catalogue.… */
  t: Dictionary;
  /** A site path in the current language: href("/faq") → "/ms/faq" */
  href: (path: string) => string;
  fmt: typeof fmt;
};

const I18nContext = createContext<I18n | null>(null);

/**
 * Language and wording for client components. Server components call
 * getDictionary(lang) and localePath(lang, …) directly.
 */
export function I18nProvider({
  lang,
  dict,
  children,
}: {
  lang: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ lang, t: dict, href: (p: string) => localePath(lang, p), fmt }),
    [lang, dict]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(I18nContext);
  if (!v) throw new Error("useI18n must be used inside <I18nProvider>");
  return v;
}
