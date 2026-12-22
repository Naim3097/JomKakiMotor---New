/**
 * Turns the filter groups set up under Content → Shop pages into the tick-box
 * facets of a listing page.
 *
 * Each group reads one property of a product (its `source`). Text sources
 * (brand, type, size, model, availability) match an option's value against
 * the product's, ignoring case; range sources (price, deposit, year, cc)
 * check the product's number against the option's From and To, both
 * inclusive and either optional.
 *
 * Option values travel in the URL, so they are the same in every language:
 * the value itself for a text option, "from-to" for a range. Options no
 * product matches are left out, and a group left with none is hidden.
 */
import type { FacetConfig } from "@/components/CatalogueClient";
import { RANGE_SOURCES } from "@/payload/globals/ShopPages";

export interface FilterSpec {
  title: string;
  source: string;
  options: { label?: string; value?: string; min?: number; max?: number }[];
}

/** What a product holds for a source: one value, several, or a number. */
export type SourceValue = string | number | string[] | undefined;

const norm = (v: string) => v.trim().toLowerCase();

export function buildFacets<T>(
  filters: FilterSpec[],
  products: T[],
  read: (product: T, source: string) => SourceValue,
  auto: {
    /** Order for options listed automatically, e.g. the Brands order */
    order?: Record<string, string[]>;
    /** Labels for automatic options, e.g. translated availability */
    labels?: Record<string, Record<string, string>>;
  } = {},
): { facets: FacetConfig[]; facetValues: (product: T) => Record<string, string> } {
  const asList = (v: SourceValue): string[] =>
    v === undefined || v === "" ? [] : Array.isArray(v) ? v : [String(v)];

  const groups: {
    key: string;
    title: string;
    options: { key: string; label: string; test: (p: T) => boolean }[];
  }[] = [];
  const usedKeys = new Set<string>();

  for (const filter of filters) {
    if (!filter.source) continue;
    let key = filter.source;
    for (let n = 2; usedKeys.has(key); n++) key = `${filter.source}${n}`;
    usedKeys.add(key);

    const isRange = RANGE_SOURCES.has(filter.source);
    let specs = filter.options;
    if (!specs.length) {
      if (isRange) continue;
      // List every value found on the products
      const seen = new Map<string, string>();
      for (const p of products)
        for (const v of asList(read(p, filter.source)))
          if (v.trim() && !seen.has(norm(v))) seen.set(norm(v), v.trim());
      const order = (auto.order?.[filter.source] ?? []).map(norm);
      const rank = (v: string) => (order.indexOf(norm(v)) + 1 || order.length + 1);
      specs = [...seen.values()]
        .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
        .map((value) => ({ value, label: auto.labels?.[filter.source]?.[value] }));
    }

    const options = specs.flatMap((o) => {
      if (isRange) {
        const min = o.min ?? undefined;
        const max = o.max ?? undefined;
        if (min === undefined && max === undefined) return [];
        const test = (p: T) => {
          const n = Number(read(p, filter.source));
          return Number.isFinite(n) && (min === undefined || n >= min) && (max === undefined || n <= max);
        };
        return [{ key: `${min ?? ""}-${max ?? ""}`, label: o.label?.trim() || `${min ?? ""} – ${max ?? ""}`, test }];
      }
      const value = o.value?.trim();
      if (!value) return [];
      const test = (p: T) => asList(read(p, filter.source)).some((v) => norm(v) === norm(value));
      return [{ key: value, label: o.label?.trim() || value, test }];
    });

    const live = options.filter((o) => products.some(o.test));
    if (live.length) groups.push({ key, title: filter.title, options: live });
  }

  return {
    facets: groups.map((g) => ({
      key: g.key,
      label: g.title,
      options: g.options.map((o) => o.key),
      optionLabels: Object.fromEntries(g.options.map((o) => [o.key, o.label])),
    })),
    facetValues: (p) =>
      Object.fromEntries(
        groups.map((g) => [
          g.key,
          g.options
            .filter((o) => o.test(p))
            .map((o) => o.key)
            .join("|"),
        ]),
      ),
  };
}
