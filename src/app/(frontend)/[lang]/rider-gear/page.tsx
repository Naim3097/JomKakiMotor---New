import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { buildFacets, type SourceValue } from "@/lib/filters";
import { getBrands, getRiderGear, getShopPage } from "@/lib/cms";
import type { GearItem } from "@/lib/types";

export async function generateMetadata(props: PageProps<"/[lang]/rider-gear">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.riderGear;
  return pageMetadata(lang, "/rider-gear", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

/** What each filter source reads from a gear item (Content → Shop pages). */
const read = (g: GearItem, source: string): SourceValue =>
  ({
    brand: g.brand,
    type: g.gearType,
    size: g.sizes ?? [],
    price: g.price,
    availability: g.availability,
  })[source];

export default async function RiderGearPage(props: PageProps<"/[lang]/rider-gear">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.catalogue;
  const [gear, brands, page] = await Promise.all([
    getRiderGear(lang),
    getBrands(),
    getShopPage("riderGear", lang),
  ]);
  const { facets, facetValues } = buildFacets(page.filters, gear, read, {
    order: { brand: brands.map((b) => b.name) },
    labels: { availability: dict.common.availability },
  });
  const items: ListingItem[] = gear.map((g) => ({
    id: g.slug,
    product: {
      href: `/rider-gear/${g.slug}`,
      name: g.name,
      brand: g.brand,
      price: g.price,
      meta: g.sizes ? fmt(t.riderGear.sizes, { sizes: g.sizes.join(", ") }) : g.gearType,
      thumb: g.gearType === "Helmet" || g.gearType === "Helmet Visor" ? "helmet" : "gear",
      image: g.image,
      availability: g.availability,
    },
    priceOrder: g.price,
    arrival: g.arrival,
    facetValues: facetValues(g),
  }));

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories["rider-gear"].label}
      blurb={page.intro}
      path="/rider-gear"
      items={items}
      newestIds={newestArrivals(gear, 3).map((g) => g.slug)}
      facets={facets}
    />
  );
}
