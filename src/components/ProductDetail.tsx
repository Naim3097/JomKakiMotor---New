import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import { TextLink } from "./Button";
import Carousel from "./Carousel";
import DetailGallery from "./DetailGallery";
import FaqAccordion from "./FaqAccordion";
import JsonLd from "./JsonLd";
import ProductEnquiry from "./ProductEnquiry";
import { Section, SectionHeading } from "./Section";
import ProductImage from "./ProductImage";
import { ProductMedia } from "./ProductMedia";
import ShareRow from "./ShareRow";
import { type ThumbKind } from "./Thumb";
import { fmt, getDictionary, localePath, type Locale } from "@/i18n";
import { getFaqs, getFinancingPartners, getSiteSettings } from "@/lib/cms";
import { rm } from "@/lib/format";
import { productSchema } from "@/lib/schema";
import type { Availability, Faq, StockRow } from "@/lib/types";

export interface DetailProps {
  lang: Locale;
  /** Language-neutral paths ("/motorcycles/x"); localized here */
  path: string;
  categoryLabel: string;
  categoryHref: string;
  thumb: ThumbKind;
  brand: string;
  name: string;
  /** Left out for motorcycles, whose price is not published (R4) */
  price?: number;
  availability: Availability;
  /** Per-variant stock when the CMS tracks it; drives the variant status line */
  stock?: StockRow[];
  highlights: string[];
  description: string[];
  featureBlocks?: { title: string; body: string }[];
  specs: { label: string; value: string }[];
  shareVariant: "full" | "compact";
  options?: { label: string; values: string[] }[];
  /**
   * Accessories: which colours fit which bike models. When set, the enquiry
   * panel asks for the bike first and only offers matching colours.
   */
  fitment?: { colour: string; models: string[] }[];
  /**
   * Rider gear: which sizes each colourway is made in, when they differ.
   * The enquiry panel then marks the pairs that do not exist.
   */
  colourSizes?: { colour: string; sizes: string[] }[];
  /** Colour option → gallery photo, so picking a colour shows it */
  colourImages?: Record<string, string>;
  cta?: string;
  /** Gallery photos — placeholder frames render until these are supplied */
  images?: string[];
  /** Motorcycle extras */
  deposit?: number;
  /** Instalment band, e.g. "3++" — shown in place of a price for vehicles (R4) */
  monthly?: string;
  isVehicle?: boolean;
  cc?: number;
  /** Overrides the site-wide credit partner list (e.g. Aveta: JCL & Chailease only) */
  financingPartners?: string[];
  faqs?: Faq[];
  related?: {
    href: string;
    name: string;
    brand: string;
    /** Left out for motorcycles, which carry `monthly` instead (R4) */
    price?: number;
    monthly?: string;
    thumb: ThumbKind;
    image?: string;
  }[];
}

export default async function ProductDetail(p: DetailProps) {
  const { lang } = p;
  const dict = getDictionary(lang);
  const t = dict.catalogue.detail;
  const [shopFaqs, partners, site] = await Promise.all([
    p.faqs ? Promise.resolve(p.faqs) : getFaqs("shop", lang),
    getFinancingPartners(),
    getSiteSettings(lang),
  ]);
  const faqs = p.faqs ?? shopFaqs;
  return (
    <>
      <Section pad="tight">
        <Breadcrumbs
          crumbs={[
            { label: dict.common.breadcrumbHome, href: localePath(lang, "/") },
            { label: p.categoryLabel, href: localePath(lang, p.categoryHref) },
            { label: p.name, href: localePath(lang, p.path) },
          ]}
        />

        <ProductMedia>
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* Presentation — picture gallery in carousel structure (R2) */}
          <div>
            <DetailGallery kind={p.thumb} label={p.name} images={p.images} />
            {(!p.images || p.images.length === 0) && (
              <p className="mt-3 text-xs text-muted/70">{t.photoPlaceholder}</p>
            )}
          </div>

          {/* Buy box */}
          <div>
            <p className="text-sm font-medium text-muted">{p.brand}</p>
            <h1 className="display-2 mt-1 text-ink">{p.name}</h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-8 gap-y-3">
              <div>
                {/* R4 slide 7: motorcycles publish the instalment band, not a
                    selling price. Everything else still shows its price. */}
                {p.monthly !== undefined ? (
                  <>
                    <p className="font-display text-3xl font-semibold tracking-[-0.02em] text-brand">
                      {fmt(t.fromMonthly, { monthly: p.monthly })}
                      <span className="text-xl">{t.perMonth}</span>
                    </p>
                    {p.deposit !== undefined && (
                      <p className="mt-1 text-sm font-semibold text-ink">
                        {p.deposit > 0 ? fmt(t.deposit, { amount: rm(p.deposit) }) : t.noDeposit}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-display text-3xl font-semibold tracking-[-0.02em] text-ink">
                    {p.price !== undefined && rm(p.price)}
                  </p>
                )}
              </div>
              <span
                className={`text-xs font-semibold uppercase tracking-[0.08em] ${
                  p.availability === "In Stock"
                    ? "text-wa"
                    : p.availability === "Out of Stock"
                      ? "text-brand"
                      : "text-muted"
                }`}
              >
                {dict.common.availability[p.availability]}
              </span>
            </div>
            {p.monthly !== undefined && (
              <p className="mt-2 text-xs text-muted/80">{t.indicative}</p>
            )}

            {/* Bullet-point form per R2 slides 19/21/22 */}
            <ul className="mt-8 list-disc space-y-2.5 border-t border-line pl-5 pt-7 text-[15px] leading-relaxed text-ink marker:text-brand">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className="mt-8 border-t border-line pt-7">
              <ProductEnquiry
                productName={
                  p.name.toLowerCase().includes(p.brand.toLowerCase())
                    ? p.name
                    : `${p.brand} ${p.name}`
                }
                path={p.path}
                number={site.whatsappMotor}
                cta={p.cta ?? dict.catalogue.enquiry.cta}
                options={p.options}
                fitment={p.fitment}
                colourSizes={p.colourSizes}
                colourImages={p.colourImages}
                stock={p.stock}
                cartItem={{
                  id: p.path,
                  name: p.name,
                  brand: p.brand,
                  price: p.price,
                  href: p.path,
                  monthly: p.monthly,
                }}
              />
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <ShareRow lang={lang} path={p.path} title={p.name} variant={p.shareVariant} />
            </div>
          </div>
        </div>
        </ProductMedia>
      </Section>

      {/* Description + specs */}
      <Section tone="surface" pad="tight">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="display-3 text-ink">{t.description}</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted">
              {p.description.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            {p.featureBlocks && p.featureBlocks.length > 0 && (
              <dl className="mt-8 divide-y divide-line border-y border-line">
                {p.featureBlocks.map((f) => (
                  <div key={f.title} className="py-4">
                    <dt className="text-[15px] font-semibold text-ink">{f.title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted">{f.body}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div>
            <h2 className="display-3 text-ink">{t.specifications}</h2>
            <table className="mt-5 w-full text-sm">
              <tbody className="divide-y divide-line border-y border-line">
                {p.specs.map((s) => (
                  <tr key={s.label}>
                    <th scope="row" className="w-2/5 py-3.5 pr-4 text-left font-medium text-muted">
                      {s.label}
                    </th>
                    <td className="py-3.5 font-medium text-ink">{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {p.isVehicle && (
              <div className="mt-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                  {t.financingPartners}
                </h3>
                <p className="mt-3 text-[15px] font-medium text-ink">
                  {(p.financingPartners ?? partners.map((f) => f.name)).join("  ·  ")}
                </p>
                {p.financingPartners && (
                  <p className="mt-1.5 text-xs text-muted">{t.partnersOnly}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Related — carousel structure with View All (R2 slide 20) */}
      {p.related && p.related.length > 0 && (
        <Section pad="tight">
          <div className="flex items-end justify-between gap-6">
            <SectionHeading title={t.youMayAlsoLike} />
            <TextLink href={localePath(lang, p.categoryHref)} className="shrink-0">
              {t.viewAll}
            </TextLink>
          </div>
          <div className="mt-8">
            <Carousel>
              {p.related.map((r) => (
                <Link key={r.href} href={localePath(lang, r.href)} className="group flex w-60 shrink-0 snap-start flex-col sm:w-72">
                  <ProductImage
                    src={r.image}
                    kind={r.thumb}
                    alt={r.name}
                    className="aspect-4/3 w-full rounded-lg transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  {/* Bottom-aligned so a name that wraps to two lines cannot
                      drop its figure below the neighbouring cards' */}
                  <div className="mt-4 flex flex-1 flex-col justify-end">
                    <p className="text-xs font-medium text-muted">{r.brand}</p>
                    <h3 className="text-[15px] font-semibold text-ink transition-colors group-hover:text-brand">{r.name}</h3>
                    {/* Motorcycles publish an instalment band, never a price
                        (R4 slide 24); this row still showed cash figures
                        until the client flagged it at R5 slide 9. */}
                    <p className="mt-1 text-[15px] font-semibold text-ink">
                      {r.monthly ? fmt(t.relatedMonthly, { monthly: r.monthly }) : r.price !== undefined && rm(r.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </Carousel>
          </div>
        </Section>
      )}

      {/* FAQ — last section before footer, per R1 */}
      <Section tone="surface">
        <SectionHeading title={t.faqTitle} />
        <div className="mt-8 max-w-3xl">
          <FaqAccordion faqs={faqs} />
        </div>
      </Section>

      <JsonLd
        data={productSchema({
          name: p.name,
          description: p.description[0] ?? "",
          price: p.price,
          path: localePath(lang, p.path),
          brand: p.brand,
          availability: p.availability,
          isVehicle: p.isVehicle,
          cc: p.cc,
        })}
      />
    </>
  );
}
