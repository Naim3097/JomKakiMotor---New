import type { Metadata } from "next";
import { Section } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import CtaBanner from "@/components/CtaBanner";
import FaqAccordion from "@/components/FaqAccordion";
import WaButton from "@/components/WaButton";
import { LinkButton } from "@/components/Button";
import { getFaqs, getSiteSettings } from "@/lib/cms";
import { generalEnquiry } from "@/lib/whatsapp";
import { getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).info.faq;
  return pageMetadata(lang, "/faq", { title: meta.title, description: meta.description });
}

export default async function FaqPage(props: PageProps<"/[lang]/faq">) {
  const lang = await resolveLang(props.params);
  const { common, info } = getDictionary(lang);
  const t = info.faq;
  const [buying, selling, site] = await Promise.all([
    getFaqs("buying", lang),
    getFaqs("selling", lang),
    getSiteSettings(lang),
  ]);
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs
          lang={lang}
          crumbs={[
            { label: common.breadcrumbHome, href: localePath(lang, "/") },
            { label: common.nav.faq, href: localePath(lang, "/faq") },
          ]}
        />
        <div className="mt-10 max-w-3xl">
          <p className="eyebrow text-brand">{t.eyebrow}</p>
          <h1 className="display-1 mt-4 text-ink">{t.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">{t.intro}</p>
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="display-3 text-ink">{t.buying}</h2>
            <div className="mt-6">
              <FaqAccordion faqs={buying} />
            </div>
          </div>
          <div>
            <h2 className="display-3 text-ink">{t.selling}</h2>
            <div className="mt-6">
              <FaqAccordion faqs={selling} />
            </div>
          </div>
        </div>
      </Section>

      {/* Compact orange banner per R3 slide 18 */}
      <CtaBanner title={t.ctaTitle} body={t.ctaBody}>
        <WaButton href={generalEnquiry(site.whatsappMotor, lang)} variant="ink" className="w-full sm:w-auto">
          {t.whatsappUs}
        </WaButton>
        <LinkButton href={localePath(lang, "/contact")} variant="outline-ink" className="w-full sm:w-auto">
          {t.contactBranch}
        </LinkButton>
      </CtaBanner>
    </>
  );
}
