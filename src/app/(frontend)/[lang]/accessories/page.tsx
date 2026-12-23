import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { buildFacets, type SourceValue } from "@/lib/filters";
import { getAccessories, getBrands, getShopPage } from "@/lib/cms";
import type { AccessoryItem } from "@/lib/types";

export async function generateMetadata(props: PageProps<"/[lang]/accessories">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.accessories;
  return pageMetadata(lang, "/accessories", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

/** What each filter source reads from an accessory (Content → Shop pages). */
const read = (a: AccessoryItem, source: string): SourceValue =>
  ({
    brand: a.brand,
    type: a.accessoryType,
    model: a.compatibleModels ?? [],
    price: a.price,
    availability: a.availability,
  })[source];

export default async function AccessoriesPage(props: PageProps<"/[lang]/accessories">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.catalogue;
  const [accessories, brands, page] = await Promise.all([
    getAccessories(lang),
    getBrands(),
    getShopPage("accessories", lang),
  ]);
  const { facets, facetValues } = buildFacets(page.filters, accessories, read, {
    order: { brand: brands.map((b) => b.name) },
    labels: { availability: dict.common.availability },
  });
  const items: ListingItem[] = accessories.map((a) => ({
    id: a.slug,
    product: {
      href: `/accessories/${a.slug}`,
      name: a.name,
      brand: a.brand,
      price: a.price,
      meta: a.compatibleModels
        ? fmt(t.accessories.fits, { models: a.compatibleModels.join(", ") })
        : a.accessoryType,
      thumb: a.accessoryType === "Sport Rims" ? "rim" : "part",
      image: a.image,
      availability: a.availability,
    },
    priceOrder: a.price,
    arrival: a.arrival,
    facetValues: facetValues(a),
  }));

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories.accessories.label}
      blurb={page.intro}
      path="/accessories"
      items={items}
      newestIds={newestArrivals(accessories, 2).map((a) => a.slug)}
      facets={facets}
    />
  );
}
