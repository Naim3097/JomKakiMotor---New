import Image from "next/image";
import { Section, SectionHeading } from "@/components/Section";
import BannerImage from "@/components/BannerImage";
import CtaBanner from "@/components/CtaBanner";
import FaqAccordion from "@/components/FaqAccordion";
import { IconBadge, type LineIconName } from "@/components/LineIcon";
import PhoneLineup from "@/components/PhoneLineup";
import WaButton from "@/components/WaButton";
import JsonLd from "@/components/JsonLd";
import { lowestBand } from "@/lib/catalog";
import { getBranches, getFaqs, getPhones, getSiteSettings, getSmartphonePage } from "@/lib/cms";
import { productSchema } from "@/lib/schema";
import { phoneOrderEnquiry, waLink } from "@/lib/whatsapp";
import { fmt, getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/smartphone">) {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).services.smartphone;
  return pageMetadata(lang, "/smartphone", { title: meta.title, description: meta.description });
}

export default async function SmartphonePage(props: PageProps<"/[lang]/smartphone">) {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).services.smartphone;
  const [models, page, faqs, branches, site] = await Promise.all([
    getPhones(),
    getSmartphonePage(lang),
    getFaqs("phone", lang),
    getBranches(),
    getSiteSettings(lang),
  ]);
  const ORDER_WA = phoneOrderEnquiry(site.whatsappPhone, lang);
  const { hero, collection, finalCta } = page;
  // The collection branch picked in the CMS, else Satok, else the first branch
  const satok =
    branches.find((b) => b.id === collection.branchCode) ??
    branches.find((b) => b.id === "satok") ??
    branches[0];
  return (
    <>
      {/* Location notice — R4 slide 15 */}
      <div className="border-b border-line bg-surface px-5 py-2.5 text-center text-xs font-medium text-muted">
        {page.notice}
      </div>

      {/* Hero — client artwork, R4 slide 16. The art is a warm gradient with
          the handsets on the right (wide) and along the bottom (portrait),
          so the copy takes the clear area and the type is dark, not light.
          Mobile reserves a bottom band for the handsets. */}
      <section className="relative overflow-hidden bg-[#f7c49b] text-ink">
        <div className="absolute inset-0" aria-hidden="true">
          <BannerImage
            desktop={hero.desktop ?? "/brand/hero-2-desktop.jpg"}
            mobile={hero.mobile ?? hero.desktop ?? "/brand/hero-2-mobile.jpg"}
            alt=""
            priority
            className="object-cover object-bottom md:object-center"
          />
        </div>

        <div className="relative mx-auto flex max-w-7xl flex-col justify-center px-5 pb-[max(400px,96vw)] pt-10 sm:px-8 md:min-h-[600px] md:py-24 md:pb-24">
          <div className="md:max-w-[420px] lg:max-w-[520px]">
            <p className="eyebrow text-ink/60">{hero.eyebrow}</p>
            <h1 className="display-1 mt-4 text-ink md:mt-6">
              {hero.title}
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-ink/75 md:mt-8 md:text-lg">
              {hero.lead}
            </p>
            <div className="mt-7 md:mt-10">
              <WaButton href={ORDER_WA} size="lg" className="w-full sm:w-auto">
                {hero.ctaLabel}
              </WaButton>
            </div>
          </div>
        </div>
      </section>

      {/* Lineup — Apple / Samsung category buttons per R4 slide 17 */}
      <Section>
        <SectionHeading kicker={t.lineup.kicker} title={t.lineup.title} />
        <PhoneLineup models={models} />
        <p className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          {t.lineup.note}
        </p>
      </Section>

      {/* Why us — R4 slide 18 */}
      <Section tone="surface" pad="tight">
        <SectionHeading
          title={t.why.title}
          lead={t.why.lead}
        />
        {/* Icons rather than numbers (R3 slide 11) */}
        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {page.why.map((w) => (
            <div key={w.title}>
              <IconBadge name={w.icon as LineIconName} />
              <p className="mt-3 text-[15px] font-semibold leading-snug text-ink">{w.title}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Financing — lead per R4 slide 19 */}
      <Section>
        <SectionHeading
          kicker={t.financing.kicker}
          title={t.financing.title}
          lead={t.financing.lead}
        />
        <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-10">
          {page.financing.map((f) => (
            <div key={f.name} className="border-t-2 border-brand pt-6">
              {/* Partner's own mark where supplied (R3 slide 12) */}
              {f.logo ? (
                <Image
                  src={f.logo}
                  alt={f.name}
                  width={220}
                  height={55}
                  className="h-11 w-auto max-w-[220px] object-contain"
                />
              ) : (
                <h3 className="display-3 text-ink">{f.name}</h3>
              )}
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.tagline}</p>
              {/* Icons per point (R3 slide 12) */}
              <dl className="mt-6 space-y-5">
                {f.points.map((pt) => (
                  <div key={pt.title} className="flex gap-3.5">
                    <IconBadge name={pt.icon as LineIconName} size="sm" />
                    <div>
                      <dt className="text-sm font-semibold text-ink">{pt.title}</dt>
                      <dd className="mt-0.5 text-sm leading-relaxed text-muted">{pt.body}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-line pt-8">
          <WaButton
            href={waLink(site.whatsappPhone, t.financing.eligibilityMessage)}
            size="lg"
            className="w-full sm:w-auto"
          >
            {t.financing.eligibilityCta}
          </WaButton>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted">
            <strong className="text-ink">{t.financing.noteStrong}</strong>{" "}
            {t.financing.note}
          </p>
        </div>
      </Section>

      {/* Steps — R4 slide 20 */}
      <Section tone="surface" pad="tight">
        <SectionHeading kicker={t.steps.kicker} title={t.steps.title} />
        {/* Icons rather than numbers (R3 slide 11) */}
        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {page.steps.map((s) => (
            <div key={s.title}>
              <IconBadge name={s.icon as LineIconName} />
              <p className="mt-3 text-[15px] font-semibold leading-snug text-ink">{s.title}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Collection — R4 slide 21 */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              kicker={collection.kicker}
              title={collection.title}
              lead={collection.lead}
            />
            <address className="mt-8 space-y-3 text-sm not-italic leading-relaxed text-muted">
              <p className="font-semibold text-ink">{fmt(t.collection.branch, { name: satok.name })}</p>
              <p>{satok.address}</p>
              <p>
                <a href={satok.mapUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline-offset-4 hover:underline">
                  {t.collection.viewMap}
                </a>
              </p>
              {collection.hours && <p>{collection.hours}</p>}
              <p>
                <a href={`mailto:${site.email}`} className="text-ink underline-offset-4 hover:underline">{site.email}</a>
                {collection.phones && (
                  <>
                    <br />
                    {collection.phones}
                  </>
                )}
              </p>
            </address>
            <p className="mt-6 max-w-md border-l-2 border-line pl-4 text-xs leading-relaxed text-muted">
              {collection.bring}
            </p>
            <div className="mt-8">
              <WaButton href={ORDER_WA} className="w-full sm:w-auto">
                {collection.ctaLabel}
              </WaButton>
            </div>
          </div>
          <iframe
            title={t.collection.mapTitle}
            src={`https://www.google.com/maps?q=${encodeURIComponent(collection.mapQuery)}&output=embed`}
            className="h-full min-h-96 w-full rounded-lg border border-line"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Section>

      {/* FAQ — R4 slide 22 */}
      <Section tone="surface">
        <SectionHeading title={t.faqTitle} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion faqs={faqs} />
        </div>
      </Section>

      {/* Final CTA — R4 slide 23 */}
      <CtaBanner
        title={finalCta.title}
        body={finalCta.body}
      >
        <WaButton href={ORDER_WA} variant="ink" className="w-full sm:w-auto">
          {finalCta.ctaLabel}
        </WaButton>
      </CtaBanner>

      <JsonLd
        data={models.map((m) =>
          productSchema({
            name: m.name,
            description: fmt(t.schemaDescription, {
              name: m.name,
              warranty: m.make === "Apple" ? "Apple Malaysia" : "Samsung Malaysia Electronics (SME)",
              monthly: lowestBand(m),
            }),
            path: localePath(lang, "/smartphone"),
            brand: m.make,
            availability: "In Stock",
          })
        )}
      />
    </>
  );
}
