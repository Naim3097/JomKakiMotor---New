import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { fmt, getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import { getMotorcycles } from "@/lib/cms";
import { rm } from "@/lib/format";

export async function generateStaticParams() {
  return (await getMotorcycles()).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata(
  props: PageProps<"/[lang]/motorcycles/[slug]">
): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const bike = (await getMotorcycles(lang)).find((m) => m.slug === slug);
  if (!bike) return {};
  const t = getDictionary(lang).catalogue.detail;
  const name = `${bike.brand} ${bike.model}`;
  return pageMetadata(lang, `/motorcycles/${bike.slug}`, {
    title: fmt(t.motorcycleTitle, { name, monthly: bike.monthly }),
    description: fmt(t.motorcycleDescription, {
      name,
      cc: bike.cc,
      type: bike.type,
      monthly: bike.monthly,
      deposit:
        bike.deposit > 0 ? fmt(t.metaWithDeposit, { amount: rm(bike.deposit) }) : t.metaNoDeposit,
    }),
  });
}

export default async function MotorcyclePage(props: PageProps<"/[lang]/motorcycles/[slug]">) {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const bikes = await getMotorcycles(lang);
  const bike = bikes.find((m) => m.slug === slug);
  if (!bike) notFound();

  // Same brand/type first, then everything else — enough cards to fill the
  // You May Also Like carousel (R2 slide 20).
  const similar = bikes.filter(
    (m) => m.slug !== bike.slug && (m.brand === bike.brand || m.type === bike.type)
  );
  const rest = bikes.filter(
    (m) => m.slug !== bike.slug && !similar.includes(m)
  );
  const related = [...similar, ...rest]
    .slice(0, 8)
    .map((m) => ({
      href: `/motorcycles/${m.slug}`,
      name: `${m.brand} ${m.model}`,
      brand: m.brand,
      price: m.price,
      monthly: m.monthly,
      thumb: "bike" as const,
      image: m.image,
    }));

  return (
    <ProductDetail
      lang={lang}
      path={`/motorcycles/${bike.slug}`}
      categoryLabel={getDictionary(lang).common.categories.motorcycles.label}
      categoryHref="/motorcycles"
      thumb="bike"
      brand={bike.brand}
      name={`${bike.brand} ${bike.model}`}
      price={bike.price}
      deposit={bike.deposit}
      monthly={bike.monthly}
      availability={bike.availability}
      stock={bike.stock}
      highlights={bike.highlights}
      description={bike.description}
      featureBlocks={bike.featureBlocks}
      specs={bike.specs}
      shareVariant="full"
      isVehicle
      cc={bike.cc}
      images={bike.images}
      colourImages={bike.colourImages}
      financingPartners={bike.financingPartners}
      options={[{ label: "Colour", values: bike.colours }]}
      related={related}
    />
  );
}
