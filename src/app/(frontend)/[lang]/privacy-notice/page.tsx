import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/Section";
import LegalDoc from "@/components/LegalDoc";
import { getLegalPages } from "@/lib/cms";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/privacy-notice">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).info.legal.privacy;
  return pageMetadata(lang, "/privacy-notice", {
    title: t.title,
    description: t.description,
    robots: { index: false },
  });
}

export default async function PrivacyPage(props: PageProps<"/[lang]/privacy-notice">) {
  const lang = await resolveLang(props.params);
  const { legal: t } = getDictionary(lang).info;
  const legal = await getLegalPages(lang);
  return (
    <Section>
      <SectionHeading kicker={t.kicker} title={t.privacy.title} />
      <LegalDoc content={legal.privacy} />
    </Section>
  );
}
