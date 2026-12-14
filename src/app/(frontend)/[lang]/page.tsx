import type { Metadata } from "next";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { pageMetadata, resolveLang } from "@/i18n/server";
import Image from "next/image";
import Link from "next/link";
import { Section, SectionHeading } from "@/components/Section";
import { LinkButton, TextLink } from "@/components/Button";
import { BikeCard, ProductCard } from "@/components/cards";
import HowItWorks from "@/components/HowItWorks";
import BrandWall from "@/components/BrandWall";
import HeroCarousel from "@/components/HeroCarousel";
import ReviewsSection from "@/components/ReviewsSection";
import ProductImage from "@/components/ProductImage";
import { type ThumbKind } from "@/components/Thumb";
import WaButton from "@/components/WaButton";
import LineIcon, { IconBadge, type LineIconName } from "@/components/LineIcon";
import { ArrowRight } from "@/components/icons";
import { newestArrivals } from "@/lib/catalog";
import {
  getAccessories,
  getBrands,
  getHeroSlides,
  getMotorcycles,
  getReviews,
  getRiderGear,
  getSearchIndex,
  getSiteSettings,
} from "@/lib/cms";
import { roadtaxEnquiry, sellEnquiry, tradeInEnquiry, waLink } from "@/lib/whatsapp";

export async function generateMetadata(props: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).home.meta;
  return pageMetadata(lang, "/", {
    title: { absolute: t.title },
    description: t.description,
  });
}

/** R2 slide 4 copy; R3 slide 2 — icons rather than photography.
 *  Wording (in order) is t.home.whyUs.items. */
const WHY_CHOOSE_US_ICONS: LineIconName[] = ["wallet", "badgeCheck", "chat", "grid"];

/** Sets the *asterisked* parts of a dictionary string in italics ("loan kedai"). */
function withEmphasis(text: string): React.ReactNode {
  return text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

/** R2 slide 5 — category cards with a See More CTA (Engine Oil removed per R3). */
/** Each card fronts a real product photo from its catalogue. */
const CATEGORIES: {
  key: "motorcycles" | "riderGear" | "accessories";
  href: string;
  thumb: ThumbKind;
  image?: string;
}[] = [
  {
    key: "motorcycles",
    href: "/motorcycles",
    thumb: "bike",
    // Filled from the catalogue at render: the first motorcycle with a photo
  },
  {
    key: "riderGear",
    href: "/rider-gear",
    thumb: "helmet",
    // A named photo the client chose (R6 slide 3), not whichever helmet
    // happens to sort first — that picked up a studio shot with a grey
    // floor and shadow, and changed with every catalogue import.
    image: "/images/home/category-rider-gear.jpg",
  },
  {
    key: "accessories",
    href: "/accessories",
    thumb: "rim",
    // Filled from the catalogue at render: the first accessory with a photo
  },
];

/** Wording for each service is t.home.services[key]. */
const SERVICES: {
  key: "sell" | "roadTax" | "tradeIn";
  href: string;
  wa: (number: string, lang: Locale) => string;
  image: string;
}[] = [
  { key: "sell", href: "/sell", wa: sellEnquiry, image: "/images/home/service-sell.jpg" },
  { key: "roadTax", href: "/road-tax", wa: roadtaxEnquiry, image: "/images/home/service-roadtax.jpg" },
  { key: "tradeIn", href: "/sell", wa: tradeInEnquiry, image: "/images/home/service-tradein.jpg" },
];

export default async function HomePage(props: PageProps<"/[lang]">) {
  const lang = await resolveLang(props.params);
  const { common, home: t } = getDictionary(lang);
  const to = (path: string) => localePath(lang, path);
  const [bikes, gear, accessories, searchIndex, brands, slides, reviews, site] =
    await Promise.all([
      getMotorcycles(lang),
      getRiderGear(lang),
      getAccessories(lang),
      getSearchIndex(lang),
      getBrands(),
      getHeroSlides(lang),
      getReviews(lang),
      getSiteSettings(lang),
    ]);
  const categories = CATEGORIES.map((c) => ({
    ...c,
    label: common.nav[c.key],
    blurb: t.categories.blurbs[c.key],
    image:
      c.image ?? (c.href === "/motorcycles" ? bikes : accessories).find((p) => p.image)?.image,
  }));
  const newBikes = newestArrivals(bikes, 4);
  const newProducts = newestArrivals(
    [
      ...gear.map((g) => ({ ...g, href: `/rider-gear/${g.slug}`, thumb: g.gearType === "Helmet" ? ("helmet" as const) : ("gear" as const) })),
      ...accessories.map((a) => ({ ...a, href: `/accessories/${a.slug}`, thumb: "rim" as const })),
    ],
    4
  );

  return (
    <>
      {/* Sliding main banner — R4 slides 3-5 */}
      <HeroCarousel slides={slides} />

      {/* Category cards — R2 slide 5: four cards with a See More CTA */}
      <Section tone="surface">
        <SectionHeading
          kicker={t.categories.kicker}
          title={t.categories.title}
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {categories.map((c) => (
            <Link
              key={c.href}
              href={to(c.href)}
              className="group flex flex-col overflow-hidden rounded-lg border border-line bg-paper transition-shadow hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
            >
              <ProductImage
                src={c.image}
                kind={c.thumb}
                alt={c.label}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="aspect-4/3 w-full transition-transform duration-500 group-hover:scale-[1.02]"
              />
              {/* The blurbs are different lengths, so See More is pinned to the
                  card's bottom edge rather than floating under its own blurb */}
              <div className="flex flex-1 flex-col border-t border-line p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink transition-colors group-hover:text-brand">
                  {c.label}
                </h3>
                <p className="mt-1 hidden text-xs leading-relaxed text-muted sm:block">{c.blurb}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand">
                  {t.categories.seeMore}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* Brand index — R2 slide 6: full-width search, logo wall */}
      <Section>
        <SectionHeading
          kicker={t.brands.kicker}
          title={t.brands.title}
        />
        <div className="mt-10">
          <BrandWall searchIndex={searchIndex} brands={brands} lang={lang} />
        </div>
      </Section>

      {/* Services — R2 slide 7: straight after the search/brand section */}
      <Section tone="ink">
        <SectionHeading
          kicker={t.services.kicker}
          title={t.services.title}
          onDark
        />
        <div className="mt-12 grid gap-10 border-t border-white/15 pt-12 md:grid-cols-3 md:gap-8">
          {SERVICES.map((s) => (
            <div key={s.key} className="flex flex-col">
              {/* Image-led per R3 feedback */}
              <div className="relative aspect-3/2 w-full overflow-hidden rounded-lg">
                <Image
                  src={s.image}
                  alt={t.services[s.key].alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
              </div>
              {/* Two lines (2.4em, display-3 at 1.15 leading plus rounding) reserved
                  the cards sit side by side, so "Roadtax & Insurance Renewal"
                  wrapping cannot drop its bullet list below the neighbouring
                  cards'. items-end keeps the one-line titles tight to their
                  lists and puts the slack under the photo instead. */}
              <h3 className="display-3 mt-5 flex items-end text-white md:min-h-[2.4em]">
                {t.services[s.key].title}
              </h3>
              {/* Check icons per R3 slide 5 */}
              <ul className="mt-3 space-y-2 text-[15px] text-white/65">
                {t.services[s.key].points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <LineIcon name="checkCircle" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
                <a
                  href={s.wa(site.whatsappMotor, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-white underline-offset-4 hover:underline"
                >
                  {t.services.startOnWhatsApp}
                </a>
                <Link
                  href={to(s.href)}
                  className="text-sm font-medium text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  {t.services[s.key].linkLabel}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Newest arrivals — R2 slide 8 */}
      <Section>
        <SectionHeading
          kicker={t.arrivals.kicker}
          title={t.arrivals.title}
          lead={t.arrivals.lead}
        />
        <div className="mt-12 space-y-16">
          <div>
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted">
                {t.arrivals.latestBikes}
              </h3>
              <TextLink href={to("/motorcycles")}>{t.arrivals.viewAll}</TextLink>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
              {newBikes.map((bike) => (
                <BikeCard key={bike.slug} bike={bike} isNew lang={lang} />
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted">
                {t.arrivals.latestGear}
              </h3>
              <TextLink href={to("/accessories")}>{t.arrivals.viewAll}</TextLink>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
              {newProducts.map((p) => (
                <ProductCard
                  key={p.slug}
                  href={p.href}
                  name={p.name}
                  brand={p.brand}
                  price={p.price}
                  kind={p.thumb}
                  image={p.image}
                  isNew
                  lang={lang}
                />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Why Choose Us — R3 slide 2: icons rather than photography.
          Sits under Newest Arrivals per client request, so it takes the grey
          tone the stripe needs at this point in the page. */}
      <Section tone="surface">
        <SectionHeading kicker={t.whyUs.kicker} title={t.whyUs.title} />
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.whyUs.items.map((w, i) => (
            <div key={w.title}>
              <IconBadge name={WHY_CHOOSE_US_ICONS[i]} />
              <h3 className="mt-4 text-base font-semibold text-ink">{w.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{withEmphasis(w.body)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* How it works — R2 slide 9: after Newest Arrivals */}
      <Section>
        <SectionHeading
          kicker={t.howItWorks.kicker}
          title={t.howItWorks.title}
          lead={t.howItWorks.lead}
        />
        <div className="mt-10">
          <HowItWorks />
        </div>
      </Section>

      {/* Google reviews — entered by hand in the CMS; hidden until there are any */}
      {reviews.length > 0 && (
        <Section tone="surface">
          <ReviewsSection reviews={reviews} profileUrl={site.reviewsProfileUrl} lang={lang} />
        </Section>
      )}

      {/* Final CTA — R2 slide 13: brand orange, compact */}
      <section className="bg-brand">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:py-14">
          <div className="max-w-xl">
            <h2 className="display-3 text-white">{t.cta.title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/85">
              {t.cta.body}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            <WaButton
              href={waLink(site.whatsappMotor, t.cta.waMessage)}
              variant="ink"
              className="w-full sm:w-auto"
            >
              {t.cta.whatsapp}
            </WaButton>
            <LinkButton href={to("/motorcycles")} variant="outline-ink" className="w-full sm:w-auto">
              {t.cta.browse}
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
