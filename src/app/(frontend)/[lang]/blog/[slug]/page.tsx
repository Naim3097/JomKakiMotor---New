import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import WaButton from "@/components/WaButton";
import LegalDoc from "@/components/LegalDoc";
import { getPosts, getSiteSettings } from "@/lib/cms";
import { SITE_NAME, SITE_URL } from "@/lib/config";
import { generalEnquiry } from "@/lib/whatsapp";
import { LOCALE_TAG, getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const post = (await getPosts(lang)).find((p) => p.slug === slug);
  if (!post) return {};
  return pageMetadata(lang, `/blog/${post.slug}`, {
    title: post.title,
    description: post.excerpt,
  });
}

export default async function BlogPostPage(props: PageProps<"/[lang]/blog/[slug]">) {
  const lang = await resolveLang(props.params);
  const { slug } = await props.params;
  const { common, info } = getDictionary(lang);
  const t = info.blog;
  const [posts, site] = await Promise.all([getPosts(lang), getSiteSettings(lang)]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const postPath = `/blog/${post.slug}`;

  return (
    <>
      <Section pad="tight">
        <Breadcrumbs
          lang={lang}
          crumbs={[
            { label: common.breadcrumbHome, href: localePath(lang, "/") },
            { label: common.nav.blog, href: localePath(lang, "/blog") },
            { label: post.title, href: localePath(lang, postPath) },
          ]}
        />
        <article className="mx-auto mt-12 max-w-3xl">
          <header>
            <time dateTime={post.date} className="text-xs font-medium text-muted">
              {t.updated}{" "}
              {new Date(post.updated ?? post.date).toLocaleDateString(LOCALE_TAG[lang], {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
            <h1 className="display-2 mt-4 text-ink">{post.title}</h1>
            {post.image && (
              <div className="relative mt-8 aspect-3/2 w-full overflow-hidden rounded-lg">
                <Image src={post.image} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
              </div>
            )}
          </header>
          <LegalDoc content={post.content} variant="article" />
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8">
            <p className="text-[15px] font-semibold text-ink">
              {t.question}
            </p>
            <WaButton href={generalEnquiry(site.whatsappMotor, lang)} className="w-full sm:w-auto">
              {t.whatsappUs}
            </WaButton>
          </footer>
          <p className="mt-8">
            <Link href={localePath(lang, "/blog")} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
              {t.allGuides}
            </Link>
          </p>
        </article>
      </Section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME },
          mainEntityOfPage: `${SITE_URL}${localePath(lang, postPath)}`,
        }}
      />
    </>
  );
}
