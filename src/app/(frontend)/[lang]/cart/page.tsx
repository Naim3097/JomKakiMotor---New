import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import CartPageClient from "@/components/CartPageClient";
import { Section } from "@/components/Section";
import { getProductPaths } from "@/lib/cms";
import { getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).info.cart;
  return pageMetadata(lang, "/cart", {
    title: meta.title,
    description: meta.description,
    robots: { index: false },
  });
}

export default async function CartPage(props: PageProps<"/[lang]/cart">) {
  const lang = await resolveLang(props.params);
  const { common, info } = getDictionary(lang);
  const validPaths = await getProductPaths();
  return (
    <Section pad="tight">
      <Breadcrumbs
        lang={lang}
        crumbs={[
          { label: common.breadcrumbHome, href: localePath(lang, "/") },
          { label: common.nav.cart, href: localePath(lang, "/cart") },
        ]}
      />
      <div className="mt-10">
        <p className="eyebrow text-brand">{info.cart.eyebrow}</p>
        <h1 className="display-1 mt-4 text-ink">{info.cart.title}</h1>
      </div>
      <div className="mt-10">
        {/* The cart outlives the catalogue, so the client needs to know which
            of its saved lines still lead anywhere */}
        <CartPageClient validPaths={validPaths} />
      </div>
    </Section>
  );
}
