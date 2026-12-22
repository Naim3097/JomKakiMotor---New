import type { Metadata } from "next";
import { getDictionary, localeHref } from "@/i18n";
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
import LineIcon, { IconBadge, LINE_ICONS, type LineIconName } from "@/components/LineIcon";
import { ArrowRight } from "@/components/icons";
import { newestArrivals } from "@/lib/catalog";
import {
  getAccessories,
  getBrands,
  getHeroSlides,
  getHomepage,
  getMotorcycles,
  getReviews,
  getRiderGear,
  getSearchIndex,
  getSiteSettings,
} from "@/lib/cms";
import { waLink } from "@/lib/whatsapp";

export async function generateMetadata(props: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await resolveLang(props.params);
  const t = getDictionary(lang).home.meta;
  return pageMetadata(lang, "/", {
    title: { absolute: t.title },
    description: t.description,
  });
}

/** Sets the *asterisked* parts of a CMS string in italics ("loan kedai"). */
function withEmphasis(text: string): React.ReactNode {
  return text.split(/\*(.+?)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
}

const isIcon = (name: string): name is LineIconName => name in LINE_ICONS;

/** Placeholder artwork for a catalogue card, from where it links. */
const thumbFor = (href: string): ThumbKind =>
  href.startsWith("/rider-gear") ? "helmet" : href.startsWith("/accessories") ? "rim" : "bike";

/**
 * Photos the sections used before they were editable, shown while the
 * matching CMS image is empty. Services go by position.
 */
const RIDER_GEAR_CARD = "/images/home/category-rider-gear.jpg";
const SERVICE_IMAGES = [
  "/images/home/service-sell.jpg",
  "/images/home/service-roadtax.jpg",
  "/images/home/service-tradein.jpg",
];

export default async function HomePage(props: PageProps<"/[lang]">) {
  const lang = await resolveLang(props.params);
  const to = (path: string) => localeHref(lang, path);
  const [bikes, gear, accessories, searchIndex, allBrands, slides, reviews, site, home] =
    await Promise.all([
      getMotorcycles(lang),
      getRiderGear(lang),
      getAccessories(lang),
      getSearchIndex(lang),
      getBrands(),
      getHeroSlides(lang),
      getReviews(lang),
      getSiteSettings(lang),
      getHomepage(lang),
    ]);
  const { categories: cat, brandWall, services, arrivals, whyUs, howItWorks, cta } = home;

  const categories = cat.cards.map((c) => ({
    ...c,
    thumb: thumbFor(c.href),
    // A card without its own photo fronts the first product photo of its shop
    image:
      c.image ??
      (c.href.startsWith("/motorcycles")
        ? bikes.find((p) => p.image)?.image
        : c.href.startsWith("/accessories")
          ? accessories.find((p) => p.image)?.image
          : c.href.startsWith("/rider-gear")
            ? RIDER_GEAR_CARD
            : undefined),
  }));

  // Picked in the CMS, in order; otherwise the most recent arrivals
  const bySlug = <T extends { slug: string }>(list: T[], slug: string) => list.find((p) => p.slug === slug);
  const newBikes = arrivals.bikeSlugs.length
    ? arrivals.bikeSlugs.flatMap((slug) => bySlug(bikes, slug) ?? [])
    : newestArrivals(bikes, 4);
  type ArrivalCard = {
    collection: "rider-gear" | "accessories";
    slug: string;
    name: string;
    brand: string;
    price: number;
    image?: string;
    arrival: string;
    href: string;
    thumb: ThumbKind;
  };
  const gearCards: ArrivalCard[] = gear.map((g) => ({
    ...g,
    collection: "rider-gear" as const,
    href: `/rider-gear/${g.slug}`,
    thumb: g.gearType === "Helmet" ? ("helmet" as const) : ("gear" as const),
  }));
  const accessoryCards: ArrivalCard[] = accessories.map((a) => ({
    ...a,
    collection: "accessories" as const,
    href: `/accessories/${a.slug}`,
    thumb: "rim" as const,
  }));
  const newProducts = arrivals.gear.length
    ? arrivals.gear.flatMap(
        (r) => bySlug(r.collection === "rider-gear" ? gearCards : accessoryCards, r.slug) ?? [],
      )
    : newestArrivals([...gearCards, ...accessoryCards], 4);

  return (
    <>
      {/* Sliding main banner — R4 slides 3-5 */}
      <HeroCarousel slides={slides} />

      {/* Category cards — R2 slide 5: four cards with a See More CTA */}
      <Section tone="surface">
        <SectionHeading kicker={cat.kicker} title={cat.title} />
        <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {categories.map((c, i) => (
            <Link
              key={i}
              href={to(c.href)}
              className="group flex flex-col overflow-hidden rounded-lg border border-line bg-paper transition-shadow hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
            >
              <ProductImage
                src={c.image}
                kind={c.thumb}
                alt={c.title}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="aspect-4/3 w-full transition-transform duration-500 group-hover:scale-[1.02]"
              />
              {/* The blurbs are different lengths, so See More is pinned to the
                  card's bottom edge rather than floating under its own blurb */}
              <div className="flex flex-1 flex-col border-t border-line p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink transition-colors group-hover:text-brand">
                  {c.title}
                </h3>
                {c.blurb && (
                  <p className="mt-1 hidden text-xs leading-relaxed text-muted sm:block">{c.blurb}</p>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-brand">
                  {cat.seeMore}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* Brand index — R2 slide 6: full-width search, logo wall */}
      <Section>
        <SectionHeading kicker={brandWall.kicker} title={brandWall.title} />
        <div className="mt-10">
          <BrandWall
            searchIndex={[...brandWall.keywords, ...searchIndex]}
            brands={brandWall.brands ?? allBrands}
            placeholder={brandWall.searchPlaceholder}
            lang={lang}
          />
        </div>
      </Section>

      {/* Services — R2 slide 7: straight after the search/brand section */}
      <Section tone="ink">
        <SectionHeading kicker={services.kicker} title={services.title} onDark />
        <div className="mt-12 grid gap-10 border-t border-white/15 pt-12 md:grid-cols-3 md:gap-8">
          {services.items.map((s, i) => (
            <div key={i} className="flex flex-col">
              {/* Image-led per R3 feedback */}
              <div className="relative aspect-3/2 w-full overflow-hidden rounded-lg">
                <Image
                  src={s.image?.url ?? SERVICE_IMAGES[i % SERVICE_IMAGES.length]}
                  alt={s.imageAlt}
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
                {s.title}
              </h3>
              {/* Check icons per R3 slide 5 */}
              <ul className="mt-3 space-y-2 text-[15px] text-white/65">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <LineIcon name="checkCircle" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
                {s.message && (
                  <a
                    href={waLink(site.whatsappMotor, s.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-white underline-offset-4 hover:underline"
                  >
                    {services.whatsappLabel}
                  </a>
                )}
                {s.linkLabel && s.href && (
                  <Link
                    href={to(s.href)}
                    className="text-sm font-medium text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {s.linkLabel}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Newest arrivals — R2 slide 8 */}
      <Section>
        <SectionHeading kicker={arrivals.kicker} title={arrivals.title} lead={arrivals.lead} />
        <div className="mt-12 space-y-16">
          <div>
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted">
                {arrivals.bikesTitle}
              </h3>
              <TextLink href={to(arrivals.bikesHref)}>{arrivals.viewAll}</TextLink>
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
                {arrivals.gearTitle}
              </h3>
              <TextLink href={to(arrivals.gearHref)}>{arrivals.viewAll}</TextLink>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
              {newProducts.map((p) => (
                <ProductCard
                  key={`${p.collection}-${p.slug}`}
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
        <SectionHeading kicker={whyUs.kicker} title={whyUs.title} />
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {whyUs.items.map((w, i) => (
            <div key={i}>
              <IconBadge name={isIcon(w.icon) ? w.icon : "checkCircle"} />
              <h3 className="mt-4 text-base font-semibold text-ink">{w.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{withEmphasis(w.body)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* How it works — R2 slide 9: after Newest Arrivals */}
      <Section>
        <SectionHeading kicker={howItWorks.kicker} title={howItWorks.title} lead={howItWorks.lead} />
        <div className="mt-10">
          <HowItWorks tabs={howItWorks.tabs} />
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
            <h2 className="display-3 text-white">{cta.title}</h2>
            {cta.body && (
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">{cta.body}</p>
            )}
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center">
            <WaButton
              href={waLink(site.whatsappMotor, cta.message)}
              variant="ink"
              className="w-full sm:w-auto"
            >
              {cta.ctaLabel}
            </WaButton>
            {cta.secondaryLabel && cta.secondaryHref && (
              <LinkButton href={to(cta.secondaryHref)} variant="outline-ink" className="w-full sm:w-auto">
                {cta.secondaryLabel}
              </LinkButton>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
