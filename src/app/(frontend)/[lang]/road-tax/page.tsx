import { Section, SectionHeading } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqAccordion from "@/components/FaqAccordion";
import WaButton from "@/components/WaButton";
import { LinkButton } from "@/components/Button";
import { getFaqs, getSiteSettings } from "@/lib/cms";
import { roadtaxEnquiry } from "@/lib/whatsapp";
import { getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/road-tax">) {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).services.roadTax;
  return pageMetadata(lang, "/road-tax", { title: meta.title, description: meta.description });
}

export default async function RoadTaxPage(props: PageProps<"/[lang]/road-tax">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.services.roadTax;
  const [faqs, site] = await Promise.all([getFaqs("road-tax", lang), getSiteSettings(lang)]);
  const ROADTAX_ENQUIRY = roadtaxEnquiry(site.whatsappMotor, lang);
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs crumbs={[
            { label: dict.common.breadcrumbHome, href: localePath(lang, "/") },
            { label: t.breadcrumb, href: localePath(lang, "/road-tax") },
          ]} />
        <div className="mt-10 max-w-3xl">
          <p className="eyebrow text-brand">{t.hero.eyebrow}</p>
          <h1 className="display-1 mt-4 text-ink">
            {t.hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            {t.hero.lead}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <WaButton href={ROADTAX_ENQUIRY} size="lg" className="w-full sm:w-auto">
              {t.hero.cta}
            </WaButton>
            <LinkButton
              href={localePath(lang, "/blog/motorcycle-roadtax-renewal-malaysia-guide")}
              size="lg"
              variant="outline"
              className="w-full sm:w-auto"
            >
              {t.hero.guideCta}
            </LinkButton>
          </div>
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-10 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {t.steps.map((s, i) => (
            <div key={s.title}>
              <span className="font-display text-3xl font-semibold tracking-[-0.02em] text-brand/40">
                0{i + 1}
              </span>
              <h2 className="mt-3 text-base font-semibold text-ink">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading title={t.faqTitle} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion faqs={faqs} />
        </div>
      </Section>

      <Section tone="ink">
        <div className="max-w-2xl">
          <h2 className="display-2 text-white">{t.finalCta.title}</h2>
          <p className="mt-4 text-lg text-white/70">
            {t.finalCta.body}
          </p>
          <div className="mt-8">
            <WaButton href={ROADTAX_ENQUIRY} size="lg" className="w-full sm:w-auto">
              {t.finalCta.cta}
            </WaButton>
          </div>
        </div>
      </Section>
    </>
  );
}
