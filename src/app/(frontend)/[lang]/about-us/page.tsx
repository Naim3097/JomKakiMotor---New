import type { Metadata } from "next";
import Image from "next/image";
import { Section, SectionHeading } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LinkButton } from "@/components/Button";
import CtaBanner from "@/components/CtaBanner";
import LineIcon from "@/components/LineIcon";
import { getAboutPage, getBranches, getFinancingPartners } from "@/lib/cms";
import { getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import aboutHero from "../../../../../public/brand/about-hero.jpg";

export async function generateMetadata(props: PageProps<"/[lang]/about-us">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).info.about;
  return pageMetadata(lang, "/about-us", { title: meta.title, description: meta.description });
}

export default async function AboutPage(props: PageProps<"/[lang]/about-us">) {
  const lang = await resolveLang(props.params);
  const { common, info } = getDictionary(lang);
  const t = info.about;
  const [branches, partners, page] = await Promise.all([
    getBranches(),
    getFinancingPartners(),
    getAboutPage(lang),
  ]);
  return (
    <>
      {/* Hero — hand-built section (not <Section>) so the client-supplied
          artwork can sit flush on the section's bottom edge: the subject's
          baseline touches the borderline into the grey section below, on
          desktop and especially on mobile (client request). */}
      <section className="relative overflow-hidden bg-paper">
        <div className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 md:pt-16">
          <Breadcrumbs
            lang={lang}
            crumbs={[
              { label: common.breadcrumbHome, href: localePath(lang, "/") },
              { label: common.nav.aboutUs, href: localePath(lang, "/about-us") },
            ]}
          />
          <div className="grid items-end gap-x-12 lg:grid-cols-[1fr_560px]">
            <div className="mt-10 max-w-3xl lg:pb-16">
              <p className="eyebrow text-brand">{page.eyebrow}</p>
              <h1 className="display-1 mt-4 text-ink">{page.title}</h1>
              <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
                {page.intro.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
            {/* The artwork runs past its column into the page's right-hand
                margin — the container caps at 1216px, so widening the column
                instead would have taken the space straight out of the
                headline. The width adds back the 2rem gutter at lg and, from
                xl, the centring margin as well, which lands the artwork's
                right edge on the viewport edge; `items-end` on the grid plus
                a section with no bottom padding keeps its base on the border
                into the next section, so it only ever grows upward. */}
            <Image
              {...(page.image
                ? { src: page.image.url, width: page.image.width ?? 1200, height: page.image.height ?? 1000 }
                : { src: aboutHero })}
              alt={page.imageAlt}
              priority
              sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 592px, (min-width: 640px) 448px, 90vw"
              className="-mx-5 mt-12 w-[calc(100%+2.5rem)] max-w-none sm:mx-auto sm:w-full sm:max-w-md lg:mx-0 lg:mt-0 lg:w-[calc(100%+2rem)] lg:max-w-none xl:w-[calc(100%+2rem+(100vw-80rem)/2)] xl:max-w-[820px]"
            />
          </div>
        </div>
      </section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              kicker={t.branches.kicker}
              title={t.branches.title}
              lead={t.branches.lead}
            />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">{t.branches.body}</p>
          </div>
          {/* Location pins per R3 slide 15 */}
          <ul className="divide-y divide-line border-y border-line">
            {branches.map((b) => (
              <li key={b.id} className="flex gap-3 py-5">
                <LineIcon name="mapPin" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand" />
                <div>
                  <p className="text-[15px] font-semibold text-ink">{b.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{b.address}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            kicker={t.financing.kicker}
            title={t.financing.title}
            lead={t.financing.lead}
          />
          <div className="border-t border-line pt-8 lg:border-t-0 lg:pt-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              {t.financing.partners}
            </p>
            {/* R2 slide 24 — renders the logo uploaded in the CMS, else the name */}
            <ul className="mt-5 grid grid-cols-2 gap-4">
              {partners.map((p) => (
                <li
                  key={p.name}
                  className="flex min-h-24 items-center justify-center rounded-lg border border-line bg-paper px-4 py-5 text-center"
                >
                  {p.logo ? (
                    <Image
                      src={p.logo}
                      alt={p.name}
                      width={150}
                      height={44}
                      className="max-h-11 w-full max-w-[150px] object-contain"
                    />
                  ) : (
                    <span className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">
                      {p.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Compact orange banner per R3 slide 17 */}
      <CtaBanner
        title={t.cta.title}
        body={t.cta.body}
      >
        <LinkButton href={localePath(lang, "/motorcycles")} variant="primary" className="w-full sm:w-auto">
          {t.cta.button}
        </LinkButton>
      </CtaBanner>
    </>
  );
}
