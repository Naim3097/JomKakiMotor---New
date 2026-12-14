import Image from "next/image";
import { Section, SectionHeading } from "@/components/Section";
import sellHero from "../../../../../public/brand/sell-hero.png";
import Breadcrumbs from "@/components/Breadcrumbs";
import BranchMap from "@/components/BranchMap";
import CtaBanner from "@/components/CtaBanner";
import FaqAccordion from "@/components/FaqAccordion";
import { IconBadge, type LineIconName } from "@/components/LineIcon";
import WaButton from "@/components/WaButton";
import { getBranches, getFaqs, getSiteSettings } from "@/lib/cms";
import { sellEnquiry, tradeInEnquiry } from "@/lib/whatsapp";
import { getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/sell">) {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).services.sell;
  return pageMetadata(lang, "/sell", { title: meta.title, description: meta.description });
}

/** Icons per R3 slide 9; wording in the services dictionary */
const REQUIREMENTS: { key: "settled" | "original" | "engine"; icon: LineIconName }[] = [
  { key: "settled", icon: "fileCheck" },
  { key: "original", icon: "shieldCheck" },
  { key: "engine", icon: "gauge" },
];

export default async function SellPage(props: PageProps<"/[lang]/sell">) {
  const lang = await resolveLang(props.params);
  const dict = getDictionary(lang);
  const t = dict.services.sell;
  const [faqs, branches, site] = await Promise.all([
    getFaqs("sell-page", lang),
    getBranches(),
    getSiteSettings(lang),
  ]);
  const SELL_ENQUIRY = sellEnquiry(site.whatsappMotor, lang);
  const TRADE_IN_ENQUIRY = tradeInEnquiry(site.whatsappMotor, lang);
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs crumbs={[
            { label: dict.common.breadcrumbHome, href: localePath(lang, "/") },
            { label: t.breadcrumb, href: localePath(lang, "/sell") },
          ]} />
        {/* Hero — text left, client-supplied bike artwork right, vertically
            level with the write-up on desktop; on mobile the artwork sits
            below the CTAs with clear space before the steps divider. */}
        <div className="grid gap-x-12 lg:grid-cols-[1fr_560px] lg:items-center">
          <div className="mt-10 max-w-3xl">
            <p className="eyebrow text-brand">{t.hero.eyebrow}</p>
            <h1 className="display-1 mt-4 text-ink">
              {t.hero.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              {t.hero.lead}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <WaButton href={SELL_ENQUIRY} size="lg" className="w-full sm:w-auto">
                {t.hero.sellCta}
              </WaButton>
              <WaButton href={TRADE_IN_ENQUIRY} size="lg" variant="outline" className="w-full sm:w-auto">
                {t.hero.tradeInCta}
              </WaButton>
            </div>
          </div>
          {/* Runs into the page's right-hand margin, same as the About hero,
              so the client's cut-out reads at a comparable size on both
              pages rather than shrinking into a 440px column. */}
          <Image
            src={sellHero}
            alt={t.hero.imageAlt}
            priority
            sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 592px, (min-width: 640px) 448px, 90vw"
            className="-mx-5 mb-14 mt-12 w-[calc(100%+2.5rem)] max-w-none sm:mx-auto sm:w-full sm:max-w-md lg:mx-0 lg:my-8 lg:w-[calc(100%+2rem)] lg:max-w-none xl:w-[calc(100%+2rem+(100vw-80rem)/2)] xl:max-w-[760px]"
          />
        </div>

        <div className="grid gap-x-10 gap-y-10 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Requirements */}
      <Section tone="surface">
        <SectionHeading
          kicker={t.requirements.kicker}
          title={t.requirements.title}
          lead={t.requirements.lead}
        />
        <div className="mt-10 divide-y divide-line border-y border-line">
          {REQUIREMENTS.map((r) => (
            <div key={r.key} className="grid gap-3 py-6 md:grid-cols-[280px_1fr] md:gap-10">
              <div className="flex items-center gap-3">
                <IconBadge name={r.icon} size="sm" />
                <h3 className="text-[15px] font-semibold text-ink">{t.requirements.items[r.key].title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted">{t.requirements.items[r.key].body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Inspection centres */}
      <Section>
        <SectionHeading
          kicker={t.branches.kicker}
          title={t.branches.title}
          lead={t.branches.lead}
        />
        {/* R2 slide 23 (equal heights) + R3 slide 9 (every branch on the map) */}
        <div className="mt-10">
          <BranchMap branches={branches} />
        </div>
      </Section>

      {/* FAQ */}
      <Section tone="surface">
        <SectionHeading title={t.faqTitle} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion faqs={faqs} />
        </div>
      </Section>

      {/* CTA — compact orange banner per R3 slide 10 */}
      <CtaBanner
        title={t.finalCta.title}
        body={t.finalCta.body}
      >
        <WaButton href={SELL_ENQUIRY} variant="ink" className="w-full sm:w-auto">
          {t.finalCta.cta}
        </WaButton>
      </CtaBanner>
    </>
  );
}
