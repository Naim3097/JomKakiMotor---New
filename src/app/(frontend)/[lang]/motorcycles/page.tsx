import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { buildFacets, type SourceValue } from "@/lib/filters";
import { getBrands, getMotorcycles, getShopPage } from "@/lib/cms";
import type { Motorcycle } from "@/lib/types";

export async function generateMetadata(props: PageProps<"/[lang]/motorcycles">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.motorcycles;
  return pageMetadata(lang, "/motorcycles", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

/** What each filter source reads from a bike (Content → Shop pages). */
const read = (m: Motorcycle, source: string): SourceValue =>
  ({
    brand: m.brand,
    type: m.type,
    deposit: m.deposit,
    year: m.year,
    cc: m.cc,
    availability: m.availability,
  })[source];

export default async function MotorcyclesPage(props: PageProps<"/[lang]/motorcycles">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const [bikes, brands, page] = await Promise.all([
    getMotorcycles(lang),
    getBrands(),
    getShopPage("motorcycles", lang),
  ]);
  // Prices are not published (R4 slide 7), so there is no price filter source
  const { facets, facetValues } = buildFacets(page.filters, bikes, read, {
    order: { brand: brands.map((b) => b.name) },
    labels: { availability: dict.common.availability },
  });
  const items: ListingItem[] = bikes.map((m) => ({
    id: m.slug,
    bike: m,
    priceOrder: m.priceRank,
    arrival: m.arrival,
    facetValues: facetValues(m),
  }));

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories.motorcycles.label}
      blurb={page.intro}
      path="/motorcycles"
      items={items}
      newestIds={newestArrivals(bikes, 4).map((m) => m.slug)}
      facets={facets}
    />
  );
}
