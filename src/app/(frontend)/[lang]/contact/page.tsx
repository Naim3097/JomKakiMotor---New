import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactForm from "@/components/ContactForm";
import { WhatsAppIcon } from "@/components/icons";
import { getBranches, getSiteSettings } from "@/lib/cms";
import { waLink } from "@/lib/whatsapp";
import { fmt, getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).info.contact;
  return pageMetadata(lang, "/contact", { title: meta.title, description: meta.description });
}

export default async function ContactPage(props: PageProps<"/[lang]/contact">) {
  const lang = await resolveLang(props.params);
  const { common, info } = getDictionary(lang);
  const t = info.contact;
  const [branches, site] = await Promise.all([getBranches(), getSiteSettings(lang)]);
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs
          lang={lang}
          crumbs={[
            { label: common.breadcrumbHome, href: localePath(lang, "/") },
            { label: common.nav.contactUs, href: localePath(lang, "/contact") },
          ]}
        />
        <div className="mt-10 max-w-3xl">
          <p className="eyebrow text-brand">{t.eyebrow}</p>
          <h1 className="display-1 mt-4 text-ink">{t.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">{t.intro}</p>
        </div>

        <div className="mt-16 divide-y divide-line border-y border-line">
          {branches.map((b) => (
            <div key={b.id} className="grid gap-6 py-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-brand">
                  {b.region}
                </p>
                <h2 className="display-3 mt-1.5 text-ink">{b.name}</h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{b.address}</p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <a
                    href={b.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {t.viewOnMaps}
                  </a>
                  <a href={`mailto:${site.email}`} className="text-muted hover:text-ink">
                    {site.email}
                  </a>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                  {t.chatWithAdvisors}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {b.staff.map((s) => (
                    <a
                      key={s.name}
                      href={waLink(s.whatsapp, fmt(t.staffEnquiry, { staff: s.name, branch: b.name }))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md border border-line px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-wa hover:text-wa"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-wa" />
                      {s.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              title={t.formTitle}
              lead={t.formLead}
            />
            <div className="mt-8 max-w-lg">
              <ContactForm />
            </div>
          </div>
          <div>
            <iframe
              title={t.mapTitle}
              src="https://www.google.com/maps?q=JomKaki+Motor+Malaysia&output=embed"
              className="h-full min-h-96 w-full rounded-lg border border-line"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </Section>
    </>
  );
}
