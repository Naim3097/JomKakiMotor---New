import type { Metadata } from "next";
import { Geist, Inter_Tight } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartContext";
import WhatsAppFab from "@/components/WhatsAppFab";
import JsonLd from "@/components/JsonLd";
import { SiteProvider } from "@/components/SiteContext";
import { getBranches, getNavigation, getSearchIndex, getSiteSettings } from "@/lib/cms";
import { I18nProvider } from "@/components/I18nContext";
import { getDictionary, LOCALE_TAG } from "@/i18n";
import { langParams, pageMetadata, resolveLang } from "@/i18n/server";
import { SITE_NAME, SITE_URL } from "@/lib/config";
import { dealerSchemas, organizationSchema } from "@/lib/schema";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang).common.meta;
  return {
    metadataBase: new URL(SITE_URL),
    ...pageMetadata(lang, "/", {
      title: { default: `${SITE_NAME} — ${t.defaultTitle}`, template: `%s | ${SITE_NAME}` },
      description: t.description,
    }),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await resolveLang(params);
  const dict = getDictionary(lang);
  const [searchIndex, site, branches, nav] = await Promise.all([
    getSearchIndex(lang),
    getSiteSettings(lang),
    getBranches(),
    getNavigation(lang),
  ]);
  return (
    <html
      lang={LOCALE_TAG[lang]}
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <I18nProvider lang={lang} dict={dict}>
        <SiteProvider settings={site}>
          <CartProvider>
            <Header searchIndex={searchIndex} nav={nav.header} />
            <main className="flex-1">{children}</main>
            <Footer site={site} nav={nav.footer} lang={lang} />
            <WhatsAppFab />
          </CartProvider>
        </SiteProvider>
        </I18nProvider>
        <JsonLd data={[organizationSchema(site), ...dealerSchemas(site, branches, lang)]} />
      </body>
    </html>
  );
}
