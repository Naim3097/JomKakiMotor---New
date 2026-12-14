import type { Metadata } from "next";
import { Section, SectionHeading } from "@/components/Section";
import LegalDoc from "@/components/LegalDoc";
import { getLegalPages } from "@/lib/cms";
import { getDictionary } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/disclaimer-notice">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).info.legal.disclaimer;
  return pageMetadata(lang, "/disclaimer-notice", {
    title: t.title,
    description: t.description,
    robots: { index: false },
  });
}

export default async function DisclaimerPage(props: PageProps<"/[lang]/disclaimer-notice">) {
  const lang = await resolveLang(props.params);
  const { legal: t } = getDictionary(lang).info;
  const legal = await getLegalPages(lang);
  return (
    <Section>
      <SectionHeading kicker={t.kicker} title={t.disclaimer.title} />
      <LegalDoc content={legal.disclaimer} />
    </Section>
  );
}
