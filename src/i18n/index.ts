import type { Locale } from "./config";
import catalogue from "./messages/catalogue";
import common from "./messages/common";
import home from "./messages/home";
import info from "./messages/info";
import services from "./messages/services";

/**
 * Fixed wording of the site, in English and Bahasa Malaysia. Content edited
 * in the CMS is translated there instead (locale switcher in the admin).
 *
 * Rules for the files in ./messages:
 *  - Each exports { en, ms }; `ms` is typed `typeof en`, so a missing or
 *    extra key is a type error.
 *  - Values are plain strings (or arrays/objects of them) so the dictionary
 *    can be handed to client components. Variable parts use {name}
 *    placeholders, filled with fmt().
 */
const namespaces = { common, home, catalogue, services, info };

export type Dictionary = {
  [K in keyof typeof namespaces]: (typeof namespaces)[K]["en"];
};

const cache: Partial<Record<Locale, Dictionary>> = {};

export function getDictionary(lang: Locale): Dictionary {
  return (cache[lang] ??= Object.fromEntries(
    Object.entries(namespaces).map(([k, v]) => [k, v[lang]])
  ) as Dictionary);
}

/** fmt("Only {n} left", { n: 2 }) → "Only 2 left" */
export function fmt(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export * from "./config";
