import { Suspense } from "react";
import Breadcrumbs from "./Breadcrumbs";
import CatalogueClient, {
  type FacetConfig,
  type ListingItem,
} from "./CatalogueClient";
import FaqAccordion from "./FaqAccordion";
import { Section, SectionHeading } from "./Section";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { getFaqs } from "@/lib/cms";

/** Shared server shell for the four shop category pages. */
export default async function CatalogueShell({
  lang,
  title,
  blurb,
  path,
  items,
  facets,
  newestIds,
}: {
  lang: Locale;
  title: string;
  blurb: string;
  /** Language-neutral path of the listing */
  path: string;
  items: ListingItem[];
  facets: FacetConfig[];
  newestIds: string[];
}) {
  const dict = getDictionary(lang);
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs
          crumbs={[
            { label: dict.common.breadcrumbHome, href: localePath(lang, "/") },
            { label: title, href: localePath(lang, path) },
          ]}
        />
        <div className="mt-4">
          <SectionHeading kicker={dict.common.nav.shop} title={title} lead={blurb} />
        </div>
        <div className="mt-8">
          <Suspense>
            <CatalogueClient items={items} facets={facets} newestIds={newestIds} />
          </Suspense>
        </div>
      </Section>
      <Section tone="surface">
        <SectionHeading title={dict.catalogue.shell.faqTitle} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion faqs={await getFaqs("shop", lang)} />
        </div>
      </Section>
    </>
  );
}

export function priceBand(price: number, bands: [number, string][]): string {
  for (const [max, label] of bands) {
    if (price <= max) return label;
  }
  return bands[bands.length - 1][1];
}
