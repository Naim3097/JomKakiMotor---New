import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { getAccessories } from "@/lib/cms";

export async function generateMetadata(props: PageProps<"/[lang]/accessories">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.accessories;
  return pageMetadata(lang, "/accessories", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

/* Facet bands per Client Comments R2 slide 16 (plus an Over RM400 band so
   higher-priced rim sets stay filterable) */
const priceBand = (p: number) =>
  p < 100
    ? "Under RM100"
    : p <= 200
      ? "RM100 - RM200"
      : p <= 300
        ? "RM200 - RM300"
        : p <= 400
          ? "RM300 - RM400"
          : "Over RM400";

export default async function AccessoriesPage(props: PageProps<"/[lang]/accessories">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.catalogue;
  const accessories = await getAccessories(lang);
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
    price: a.price,
    arrival: a.arrival,
    facetValues: {
      type: a.accessoryType,
      brand: a.brand,
      model: (a.compatibleModels ?? []).join("|"),
      price: priceBand(a.price),
    },
  }));

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories.accessories.label}
      blurb={t.accessories.blurb}
      path="/accessories"
      items={items}
      newestIds={newestArrivals(accessories, 2).map((a) => a.slug)}
      facets={[
        /* Option lists fixed by Client Comments R2 slide 16 */
        { key: "brand", label: t.facets.brand, options: ["PPR", "ENKEI", "AEROX THAI"] },
        { key: "type", label: t.facets.type, options: ["Sport Rims", "Fork Lay"] },
        {
          key: "model",
          label: t.facets.compatibleModel,
          options: ["Yamaha Y15ZR", "Yamaha Y125Z", "Yamaha LC135", "Yamaha NVX"],
        },
        {
          key: "price",
          label: t.facets.price,
          options: ["RM100 - RM200", "RM200 - RM300", "RM300 - RM400", "Over RM400"],
          optionLabels: t.priceBands,
        },
      ]}
    />
  );
}
