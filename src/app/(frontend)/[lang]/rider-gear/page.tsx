import CatalogueShell from "@/components/CatalogueShell";
import type { ListingItem } from "@/components/CatalogueClient";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { newestArrivals } from "@/lib/catalog";
import { getRiderGear } from "@/lib/cms";

export async function generateMetadata(props: PageProps<"/[lang]/rider-gear">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).catalogue.riderGear;
  return pageMetadata(lang, "/rider-gear", {
    title: t.metaTitle,
    description: t.metaDescription,
  });
}

const priceBand = (p: number) =>
  p < 100 ? "Under RM100" : p <= 500 ? "RM100 – RM500" : "Over RM500";

export default async function RiderGearPage(props: PageProps<"/[lang]/rider-gear">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.catalogue;
  const gear = await getRiderGear(lang);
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
    price: g.price,
    arrival: g.arrival,
    facetValues: {
      type: g.gearType,
      brand: g.brand,
      size: (g.sizes ?? []).join("|"),
      price: priceBand(g.price),
    },
  }));

  return (
    <CatalogueShell
      lang={lang}
      title={dict.common.categories["rider-gear"].label}
      blurb={t.riderGear.blurb}
      path="/rider-gear"
      items={items}
      newestIds={newestArrivals(gear, 3).map((g) => g.slug)}
      facets={[
        /* Option lists fixed by Client Comments R2 slide 17 */
        { key: "brand", label: t.facets.brand, options: ["KYT", "ARC", "Yamaha", "SGV", "BOGO"] },
        {
          key: "type",
          label: t.facets.type,
          options: ["Helmet", "Helmet Spoiler", "Helmet Visor", "Raincoat"],
        },
        { key: "size", label: t.facets.size, options: ["M", "L", "XL", "XXL"] },
        {
          key: "price",
          label: t.facets.price,
          options: ["Under RM100", "RM100 – RM500", "Over RM500"],
          optionLabels: t.priceBands,
        },
      ]}
    />
  );
}
