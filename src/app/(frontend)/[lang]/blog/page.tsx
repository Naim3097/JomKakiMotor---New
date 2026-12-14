import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/Section";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getPosts } from "@/lib/cms";
import { LOCALE_TAG, getDictionary, localePath } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";

export async function generateMetadata(props: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const { meta } = getDictionary(lang).info.blog;
  return pageMetadata(lang, "/blog", { title: meta.title, description: meta.description });
}

export default async function BlogIndexPage(props: PageProps<"/[lang]/blog">) {
  const lang = await resolveLang(props.params);
  const { common, info } = getDictionary(lang);
  const t = info.blog;
  const posts = await getPosts(lang);
  return (
    <Section pad="tight">
      <Breadcrumbs
        lang={lang}
        crumbs={[
          { label: common.breadcrumbHome, href: localePath(lang, "/") },
          { label: common.nav.blog, href: localePath(lang, "/blog") },
        ]}
      />
      <div className="mt-10 max-w-3xl">
        <p className="eyebrow text-brand">{t.eyebrow}</p>
        <h1 className="display-1 mt-4 text-ink">{t.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted">{t.intro}</p>
      </div>
      <div className="mt-16 divide-y divide-line border-y border-line">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={localePath(lang, `/blog/${post.slug}`)}
            className="group grid gap-5 py-8 transition-colors hover:bg-surface md:grid-cols-[240px_1fr] md:gap-10 md:px-4 md:py-10"
          >
            {/* Thumbnail per R2 slide 25 — placeholder frame until the
                client supplies article imagery */}
            <div>
              {post.image ? (
                <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg">
                  <Image src={post.image} alt="" fill sizes="(min-width: 768px) 240px, 100vw" className="object-cover" />
                </div>
              ) : (
                <div
                  className="flex aspect-4/3 w-full items-center justify-center rounded-lg bg-[#ececea] text-[#d3d3cf]"
                  role="img"
                  aria-label={t.imageSoon}
                >
                  <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="10" y="14" width="44" height="36" rx="3" />
                    <circle cx="24" cy="27" r="4" />
                    <path d="M10 44l14-12 10 8 8-6 12 10" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              <time dateTime={post.date} className="mt-2 block text-xs font-medium text-muted">
                {new Date(post.date).toLocaleDateString(LOCALE_TAG[lang], { day: "numeric", month: "long", year: "numeric" })}
              </time>
            </div>
            <div>
              <h2 className="display-3 max-w-2xl text-ink transition-colors group-hover:text-brand">{post.title}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{post.excerpt}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-ink underline-offset-4 group-hover:underline">
                {t.readGuide}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
