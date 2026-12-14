import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { getBrands, getMotorcycles } from "@/lib/cms";

export async function generateMetadata(props: PageProps<"/[lang]/motorcycles">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.motorcycles;
  return pageMetadata(lang, "/motorcycles", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

/* Facet bands per Client Comments R2 slide 15; the price band is gone —
   R4 slide 7 removes published motorcycle prices, so a price filter would
   have nothing to stand on. */

/* R6 slide 4: the lowest band starts at RM100, not RM500 — the Yamaha PG-1
   asks RM100 down, so the old label described a band nothing fell into. */
const DEPOSIT_BANDS = [
  "No Deposit Required",
  "RM100 - RM1,000",
  "RM1,000 - RM5,000",
  "Over RM5,000",
] as const;

const depositBand = (d: number) =>
  d <= 0
    ? DEPOSIT_BANDS[0]
    : d <= 1000
      ? DEPOSIT_BANDS[1]
      : d <= 5000
        ? DEPOSIT_BANDS[2]
        : DEPOSIT_BANDS[3];

const yearBand = (y: number) =>
  y >= 2026 ? "Latest Models (2026 - Present)" : "Older Models (Before 2026)";

/**
 * Brand filter options: every brand with a motorcycle on sale, in the order
 * the brands are arranged in the CMS (brands it does not place go last).
 */
const brandOptions = (inStock: string[], order: string[]) =>
  [...inStock].sort(
    (a, b) =>
      (order.indexOf(a) + 1 || order.length + 1) - (order.indexOf(b) + 1 || order.length + 1) ||
      a.localeCompare(b)
  );

const TYPE_OPTIONS = ["Underbone", "Scooter", "Cafe Racer", "Mini-sport", "Sport", "Naked"];

export default async function MotorcyclesPage(props: PageProps<"/[lang]/motorcycles">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.catalogue;
  const [bikes, brands] = await Promise.all([getMotorcycles(lang), getBrands()]);
  const items: ListingItem[] = bikes.map((m) => ({
    id: m.slug,
    bike: m,
    price: m.price,
    arrival: m.arrival,
    facetValues: {
      brand: m.brand,
      type: m.type,
      deposit: depositBand(m.deposit),
      year: yearBand(m.year),
      availability: m.availability,
    },
  }));

  const uniq = (key: keyof (typeof items)[0]["facetValues"]) =>
    [...new Set(items.map((i) => i.facetValues[key]))];

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories.motorcycles.label}
      blurb={t.motorcycles.blurb}
      path="/motorcycles"
      items={items}
      newestIds={newestArrivals(bikes, 4).map((m) => m.slug)}
      facets={[
        /* Options are the client's preferred order, narrowed to what is
           actually in stock — a discontinued brand or type disappears. */
        { key: "brand", label: t.facets.brand, options: brandOptions(uniq("brand"), brands.map((b) => b.name)) },
        { key: "type", label: t.facets.type, options: TYPE_OPTIONS.filter((t) => uniq("type").includes(t)) },
        {
          key: "deposit",
          label: t.facets.deposit,
          options: DEPOSIT_BANDS.filter((dp) => uniq("deposit").includes(dp)),
          optionLabels: t.depositBands,
        },
        {
          key: "year",
          label: t.facets.year,
          options: ["Latest Models (2026 - Present)", "Older Models (Before 2026)"].filter((y) =>
            uniq("year").includes(y)
          ),
          optionLabels: t.yearBands,
        },
        {
          key: "availability",
          label: t.facets.availability,
          options: uniq("availability"),
          optionLabels: dict.common.availability,
        },
      ]}
    />
  );
}
