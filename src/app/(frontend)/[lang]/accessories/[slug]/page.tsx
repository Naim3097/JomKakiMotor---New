import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { getAccessories } from "@/lib/cms";
import { rm } from "@/lib/format";

export async function generateStaticParams() {
  return (await getAccessories()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(
  props: PageProps<"/[lang]/accessories/[slug]">
): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const accessories = await getAccessories(lang);
  const item = accessories.find((a) => a.slug === slug);
  if (!item) return {};
  return pageMetadata(lang, `/accessories/${item.slug}`, {
    title: `${item.name} — ${rm(item.price)}`,
    description: fmt(getDictionary(lang).catalogue.detail.accessoryDescription, {
      excerpt: item.description[0]?.slice(0, 150) ?? "",
    }),
  });
}

export default async function AccessoryPage(props: PageProps<"/[lang]/accessories/[slug]">) {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const accessories = await getAccessories(lang);
  const item = accessories.find((a) => a.slug === slug);
  if (!item) notFound();

  const related = accessories.filter((a) => a.slug !== item.slug)
    .slice(0, 4)
    .map((a) => ({
      href: `/accessories/${a.slug}`,
      name: a.name,
      brand: a.brand,
      price: a.price,
      thumb: (a.accessoryType === "Sport Rims" ? "rim" : "part") as "rim" | "part",
      image: a.image,
    }));

  return (
    <ProductDetail
      lang={lang}
      path={`/accessories/${item.slug}`}
      categoryLabel={getDictionary(lang).common.categories.accessories.label}
      categoryHref="/accessories"
      thumb={item.accessoryType === "Sport Rims" ? "rim" : "part"}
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
      fitment={item.fitment}
      options={item.fitment ? [] : item.colours ? [{ label: "Colour", values: item.colours }] : []}
      related={related}
    />
  );
}
