import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { getRiderGear } from "@/lib/cms";
import { rm } from "@/lib/format";

export async function generateStaticParams() {
  return (await getRiderGear()).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(
  props: PageProps<"/[lang]/rider-gear/[slug]">
): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const gear = await getRiderGear(lang);
  const item = gear.find((g) => g.slug === slug);
  if (!item) return {};
  return pageMetadata(lang, `/rider-gear/${item.slug}`, {
    title: `${item.name} — ${rm(item.price)}`,
    description: fmt(getDictionary(lang).catalogue.detail.gearDescription, {
      excerpt: item.description[0]?.slice(0, 150) ?? "",
    }),
  });
}

export default async function GearPage(props: PageProps<"/[lang]/rider-gear/[slug]">) {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const gear = await getRiderGear(lang);
  const item = gear.find((g) => g.slug === slug);
  if (!item) notFound();

  const related = gear.filter((g) => g.slug !== item.slug)
    .slice(0, 8)
    .map((g) => ({
      href: `/rider-gear/${g.slug}`,
      name: g.name,
      brand: g.brand,
      price: g.price,
      thumb: (g.gearType === "Helmet" || g.gearType === "Helmet Visor" ? "helmet" : "gear") as "helmet" | "gear",
      image: g.image,
    }));

  return (
    <ProductDetail
      lang={lang}
      path={`/rider-gear/${item.slug}`}
      categoryLabel={getDictionary(lang).common.categories["rider-gear"].label}
      categoryHref="/rider-gear"
      thumb={item.gearType === "Helmet" || item.gearType === "Helmet Visor" ? "helmet" : "gear"}
      brand={item.brand}
      name={item.name}
      price={item.price}
      availability={item.availability}
      stock={item.stock}
      highlights={item.highlights}
      description={item.description}
      specs={item.specs}
      shareVariant={item.shareVariant}
      images={item.images}
      colourImages={item.colourImages}
      colourSizes={item.colourSizes}
      options={[
        ...(item.sizes ? [{ label: "Size", values: item.sizes }] : []),
        ...(item.colours ? [{ label: "Colour", values: item.colours }] : []),
      ]}
      related={related}
    />
  );
}
