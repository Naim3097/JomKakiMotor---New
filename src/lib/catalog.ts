import { getDictionary, type Locale } from "@/i18n";

export type CategoryKey = "motorcycles" | "rider-gear" | "accessories";

/**
 * Catalogue names and blurbs, in the given language. The wording lives in
 * src/i18n/messages/common.ts (categories).
 */
export function categoryMeta(lang: Locale): Record<CategoryKey, { label: string; blurb: string }> {
  return getDictionary(lang).common.categories;
}

/** Flat search index across all four catalogues. */
export interface SearchEntry {
  label: string;
  sub: string;
  href: string;
}

export const PHONE_MAKES = ["Apple", "Samsung"] as const;

/** Cheapest band across a phone's storage tiers, e.g. "2++" */
export function lowestBand(m: { storage: { monthly: string }[] }): string {
  return m.storage.map((s) => s.monthly).sort()[0];
}

export function newestArrivals<T extends { arrival: string }>(
  items: T[],
  count: number
): T[] {
  return [...items].sort((a, b) => b.arrival.localeCompare(a.arrival)).slice(0, count);
}

