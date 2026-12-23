/**
 * Everything the public site reads from the CMS.
 *
 * Each getter queries Payload's Local API (straight to Postgres, no HTTP),
 * maps the result onto the shapes the components were built around (see
 * lib/types.ts — images become plain URLs, relationships become names), and
 * caches it under a tag. Saving in the admin calls revalidateTag for that
 * tag (payload/revalidate.ts), so pages pick up the change on their next
 * request without a redeploy.
 *
 * Only published products and posts are returned; drafts stay in the admin.
 * Products and posts come back in the order they were added (the order the
 * original data files listed them); pages sort them as they need.
 */
import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { getPayload, type Where } from "payload";

import type {
  Accessory as CmsAccessory,
  Media,
  Motorcycle as CmsMotorcycle,
  RiderGear as CmsRiderGear,
} from "@/payload-types";
import type {
  AccessoryItem,
  Availability,
  BlogPost,
  Branch,
  Brand,
  Faq,
  FinancingPartner,
  GearItem,
  HeroSlide,
  Motorcycle,
  PhoneModel,
  Review,
  RichTextValue,
  AboutPageContent,
  CmsImage,
  HomepageContent,
  NavigationContent,
  NavLink,
  SellPageContent,
  SiteSettings,
  SmartphonePageContent,
  StockRow,
} from "./types";
import type { FilterSpec } from "./filters";
import { pageDefaults } from "./pageDefaults";
import type { SearchEntry } from "./catalog";
import { waLink } from "./whatsapp";
import { TAGS } from "./cacheTags";
import { slugify } from "@/payload/fields";

export { TAGS };

import { getDictionary, localeHref, localePath } from "@/i18n";
import type { Locale } from "@/i18n/config";
export type { Locale };


const payload = () => getPayload({ config });

const published: Where = { _status: { equals: "published" } };

/** Wraps a getter in the data cache under the given tags. */
function cached<A extends unknown[], R>(
  key: string,
  tags: string[],
  fn: (...args: A) => Promise<R>,
): (...args: A) => Promise<R> {
  return unstable_cache(fn, ["cms", key], { tags });
}

/* ---------- mapping helpers ---------- */

const url = (m: number | Media | null | undefined): string | undefined =>
  m && typeof m === "object" ? (m.url ?? undefined) : undefined;

/** An uploaded image with its size, for next/image */
const img = (m: number | Media | null | undefined): CmsImage | undefined =>
  m && typeof m === "object" && m.url
    ? { url: m.url, width: m.width ?? undefined, height: m.height ?? undefined, alt: m.alt ?? undefined }
    : undefined;

/** The CMS value, or the shipped wording while the field is empty. */
const str = (v: string | null | undefined, fallback: string): string =>
  typeof v === "string" && v.trim() ? v : fallback;

/** The CMS list, or the shipped one while the list is empty. */
function list<C, R>(rows: C[] | null | undefined, map: (row: C) => R, fallback: R[]): R[] {
  return rows?.length ? rows.map(map) : fallback;
}

const links = (rows: { label: string; link: string }[] | null | undefined, fallback: { label: string; link: string }[]): NavLink[] =>
  list(rows, (r) => ({ label: r.label, href: r.link }), fallback.map((r) => ({ label: r.label, href: r.link })));

const nameOf = (r: unknown): string =>
  r && typeof r === "object" && "name" in r ? String((r as { name: string }).name) : "";

const paragraphs = (s: string | null | undefined) =>
  (s ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

type WithPhotos = Pick<CmsMotorcycle, "image" | "gallery" | "colours">;

function photos(d: WithPhotos) {
  const colourImages: Record<string, string> = {};
  for (const c of d.colours ?? []) {
    const u = url(c.image);
    if (u) colourImages[c.name] = u;
  }
  return {
    image: url(d.image),
    images: (d.gallery ?? []).map(url).filter((u): u is string => Boolean(u)),
    colours: (d.colours ?? []).map((c) => c.name),
    colourImages: Object.keys(colourImages).length ? colourImages : undefined,
  };
}

type CmsStock = NonNullable<CmsMotorcycle["stock"]>[number] & { size?: string; model?: string };

function stock(d: { trackStock?: boolean | null; stock?: CmsStock[] | null }): StockRow[] | undefined {
  if (!d.trackStock) return undefined;
  return (d.stock ?? []).map((r) => ({
    colour: r.colour,
    size: r.size ?? undefined,
    model: r.model ?? undefined,
    branch: r.branch && typeof r.branch === "object" ? r.branch.name : undefined,
    quantity: r.quantity ?? 0,
  }));
}

/**
 * Calendar date (YYYY-MM-DD) in Malaysia. Payload stores dates as UTC
 * timestamps, and a date picked in the admin is midnight Malaysia time —
 * 16:00 the previous day in UTC — so slicing the ISO string would show
 * every date a day early.
 */
/** Out of Stock when stock is tracked and every row is at zero; Pre-Order stands. */
function availability(d: {
  availability: "In Stock" | "Pre-Order";
  trackStock?: boolean | null;
  stock?: { quantity?: number | null }[] | null;
}): Availability {
  if (d.availability === "Pre-Order" || !d.trackStock) return d.availability;
  const total = (d.stock ?? []).reduce((n, r) => n + (r.quantity ?? 0), 0);
  return total > 0 ? "In Stock" : "Out of Stock";
}

const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" });

/* ---------- catalogue ---------- */

function toMotorcycle(d: CmsMotorcycle, priceRank: number): Motorcycle {
  const partners = (d.financingPartners ?? []).map(nameOf).filter(Boolean);
  return {
    slug: d.slug,
    brand: nameOf(d.brand),
    model: d.model,
    type: d.type,
    cc: d.cc,
    priceRank,
    deposit: d.deposit ?? 0,
    monthly: d.monthly,
    year: d.year,
    availability: availability(d),
    popular: Boolean(d.popular),
    arrival: dateOnly(d.arrival),
    ...photos(d),
    financingPartners: partners.length ? partners : undefined,
    highlights: d.highlights ?? [],
    description: paragraphs(d.description),
    featureBlocks: (d.featureBlocks ?? []).map((f) => ({ title: f.title, body: f.body })),
    specs: (d.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
    stock: stock(d),
  };
}

function toProductBase(d: CmsRiderGear | CmsAccessory) {
  return {
    slug: d.slug,
    name: d.name,
    brand: nameOf(d.brand),
    price: d.price,
    availability: availability(d),
    arrival: dateOnly(d.arrival),
    ...photos(d),
    highlights: d.highlights ?? [],
    description: paragraphs(d.description),
    specs: (d.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
    shareVariant: d.shareVariant ?? "compact",
    stock: stock(d as Parameters<typeof stock>[0]),
  };
}

// The key is versioned because cached entries outlive a deploy: under the old
// "motorcycles" key, bikes cached with their price would still be served.
export const getMotorcycles = cached("motorcycles-v2", [TAGS.motorcycles, TAGS.brands, TAGS["financing-partners"], TAGS.media, TAGS.branches], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "motorcycles",
    where: published,
    sort: "createdAt",
    pagination: false,
    depth: 2,
    locale,
  });
  // Equal prices share a rank, so sorting treats them as the tie they are
  const prices = [...new Set(docs.map((d) => d.price ?? 0))].sort((a, b) => a - b);
  return docs.map((d) => toMotorcycle(d, prices.indexOf(d.price ?? 0)));
});

export const getRiderGear = cached("rider-gear", [TAGS["rider-gear"], TAGS.brands, TAGS.media, TAGS.branches], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "rider-gear",
    where: published,
    sort: "createdAt",
    pagination: false,
    depth: 2,
    locale,
  });
  return docs.map(
    (d): GearItem => ({
      ...toProductBase(d),
      gearType: d.gearType,
      sizes: d.sizes?.length ? d.sizes : undefined,
      colourSizes: d.colourSizes?.length
        ? d.colourSizes.map((c) => ({ colour: c.colour, sizes: c.sizes ?? [] }))
        : undefined,
    }),
  );
});

export const getAccessories = cached("accessories", [TAGS.accessories, TAGS.brands, TAGS.media, TAGS.branches], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "accessories",
    where: published,
    sort: "createdAt",
    pagination: false,
    depth: 2,
    locale,
  });
  return docs.map(
    (d): AccessoryItem => ({
      ...toProductBase(d),
      accessoryType: d.accessoryType,
      compatibleModels: d.compatibleModels?.length ? d.compatibleModels : undefined,
      fitment: d.fitment?.length
        ? d.fitment.map((f) => ({ colour: f.colour, models: f.models ?? [] }))
        : undefined,
    }),
  );
});

export const getPhones = cached("phones", [TAGS.phones, TAGS.media], async () => {
  const { docs } = await (await payload()).find({
    collection: "phones",
    sort: ["order", "createdAt"],
    pagination: false,
    depth: 1,
  });
  return docs.map(
    (d): PhoneModel => ({
      // Name-based, so cart lines saved before the CMS (e.g. "iphone-17") still match
      id: slugify(d.name),
      make: d.make,
      name: d.name,
      image: url(d.image),
      storage: d.storage.map((s) => ({ size: s.size, monthly: s.monthly })),
    }),
  );
});

export const getBrands = cached("brands", [TAGS.brands, TAGS.media], async () => {
  const { docs } = await (await payload()).find({
    collection: "brands",
    // The brand wall shows the curated list; brands created only because a
    // product named them sit at order ≥ 100 until an editor places them.
    where: { order: { less_than: 100 } },
    sort: ["order", "createdAt"],
    pagination: false,
    depth: 1,
  });
  return docs.map(
    (d): Brand => ({ name: d.name, logo: url(d.logo), href: `/${d.catalogue}` as Brand["href"] }),
  );
});

export const getFinancingPartners = cached("financing-partners", [TAGS["financing-partners"], TAGS.media], async () => {
  const { docs } = await (await payload()).find({
    collection: "financing-partners",
    sort: ["order", "createdAt"],
    pagination: false,
    depth: 1,
  });
  return docs.map((d): FinancingPartner => ({ name: d.name, logo: url(d.logo) }));
});

/* ---------- content ---------- */

export type FaqGroup = "shop" | "buying" | "selling" | "sell-page" | "phone" | "road-tax";

export const getFaqs = cached("faqs", [TAGS.faqs], async (group: FaqGroup, locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "faqs",
    where: { group: { equals: group } },
    sort: ["order", "createdAt"],
    pagination: false,
    locale,
  });
  return docs.map((d): Faq => ({ q: d.question, a: paragraphs(d.answer) }));
});

export const getReviews = cached("reviews", [TAGS.reviews], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "reviews",
    sort: ["order", "createdAt"],
    pagination: false,
    locale,
  });
  return docs.map((d): Review => ({ name: d.name, rating: d.rating, text: d.text }));
});

export const getBranches = cached("branches", [TAGS.branches], async () => {
  const { docs } = await (await payload()).find({
    collection: "branches",
    sort: ["order", "createdAt"],
    pagination: false,
  });
  return docs.map(
    (d): Branch => ({
      id: d.code,
      name: d.name,
      region: d.region,
      address: d.address,
      mapUrl: d.mapUrl,
      mapQuery: d.mapQuery || undefined,
      staff: (d.staff ?? []).map((s) => ({ name: s.name, whatsapp: s.whatsapp })),
    }),
  );
});

function toPost(d: {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  updated?: string | null;
  image?: number | Media | null;
  content?: unknown;
}): BlogPost {
  return {
    slug: d.slug,
    title: d.title,
    excerpt: d.excerpt,
    date: dateOnly(d.date),
    updated: d.updated ? dateOnly(d.updated) : undefined,
    image: url(d.image),
    content: d.content as RichTextValue | undefined,
  };
}

export const getPosts = cached("posts", [TAGS.posts, TAGS.media], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "posts",
    where: published,
    sort: "createdAt",
    pagination: false,
    depth: 1,
    locale,
  });
  return docs.map(toPost);
});

/* ---------- globals ---------- */

export const getSiteSettings = cached("site-settings", [TAGS["site-settings"]], async (locale: Locale = "en") => {
  const s = await (await payload()).findGlobal({ slug: "site-settings", locale });
  return {
    whatsappMotor: s.whatsappMotor,
    whatsappPhone: s.whatsappPhone,
    email: s.email,
    hours: (s.hours ?? []).map((h) => ({ days: h.days, time: h.time })),
    socials: (s.socials ?? []).map((g) => ({
      label: g.label,
      facebook: g.facebook || undefined,
      instagram: g.instagram || undefined,
      tiktok: g.tiktok || undefined,
    })),
    reviewsProfileUrl: s.reviewsProfileUrl ?? undefined,
    copyright: s.copyright,
  } satisfies SiteSettings;
});

export const getHeroSlides = cached("homepage", [TAGS.homepage, TAGS.media, TAGS["site-settings"]], async (locale: Locale = "en") => {
  const p = await payload();
  const [home, site] = await Promise.all([
    p.findGlobal({ slug: "homepage", depth: 1, locale }),
    p.findGlobal({ slug: "site-settings", locale }),
  ]);
  return (home.heroSlides ?? []).map(
    (s, i): HeroSlide => ({
      id: s.id ?? String(i),
      tag: s.tag ?? "",
      headline: s.headline,
      body: s.body ?? "",
      tone: s.tone,
      desktop: url(s.desktop) ?? "",
      mobile: url(s.mobile) ?? url(s.desktop) ?? "",
      focus: s.focus ?? "md:object-center",
      alt: s.alt ?? "",
      ctas: (s.ctas ?? []).map((c) =>
        c.kind === "whatsapp"
          ? {
              label: c.label,
              wa: true,
              href: waLink(
                c.whatsappLine === "phone" ? site.whatsappPhone : site.whatsappMotor,
                c.message ?? "",
              ),
            }
          : {
              label: c.label,
              // Site paths follow the visitor's language; full URLs stay as typed
              href: c.href?.startsWith("/") ? localePath(locale, c.href) : (c.href ?? localePath(locale, "/")),
            },
      ),
    }),
  );
});

export const getSmartphonePage = cached("smartphone-page", [TAGS["smartphone-page"], TAGS.media, TAGS.branches], async (locale: Locale = "en"): Promise<SmartphonePageContent> => {
  const g = await (await payload()).findGlobal({ slug: "smartphone-page", depth: 1, locale });
  const d = pageDefaults(locale).smartphonePage;
  const c = g.collection;
  return {
    notice: str(g.notice, d.notice),
    hero: {
      eyebrow: str(g.hero?.eyebrow, d.hero.eyebrow),
      title: str(g.hero?.title, d.hero.title),
      lead: str(g.hero?.lead, d.hero.lead),
      ctaLabel: str(g.hero?.ctaLabel, d.hero.ctaLabel),
      desktop: url(g.hero?.desktop),
      mobile: url(g.hero?.mobile),
    },
    collection: {
      kicker: str(c?.kicker, d.collection.kicker),
      title: str(c?.title, d.collection.title),
      lead: str(c?.lead, d.collection.lead),
      branchCode: c?.branch && typeof c.branch === "object" ? c.branch.code : undefined,
      hours: str(c?.hours, d.collection.hours),
      phones: str(c?.phones, d.collection.phones),
      bring: str(c?.bring, d.collection.bring),
      ctaLabel: str(c?.ctaLabel, d.collection.ctaLabel),
      mapQuery: str(c?.mapQuery, d.collection.mapQuery),
    },
    finalCta: {
      title: str(g.finalCta?.title, d.finalCta.title),
      body: str(g.finalCta?.body, d.finalCta.body),
      ctaLabel: str(g.finalCta?.ctaLabel, d.finalCta.ctaLabel),
    },
    financing: (g.financing ?? []).map((f) => ({
      name: f.name,
      logo: url(f.logo),
      tagline: f.tagline ?? "",
      points: (f.points ?? []).map((p) => ({ title: p.title, body: p.body, icon: p.icon })),
    })),
    steps: (g.steps ?? []).map((s) => ({ title: s.title, icon: s.icon })),
    why: (g.why ?? []).map((s) => ({ title: s.title, icon: s.icon })),
  };
});

export const getNavigation = cached("navigation", [TAGS.navigation, TAGS.media], async (locale: Locale = "en"): Promise<NavigationContent> => {
  const g = await (await payload()).findGlobal({ slug: "navigation", depth: 1, locale });
  const d = pageDefaults(locale).navigation;
  const h = g.header;
  const f = g.footer;
  return {
    header: {
      logo: img(h?.logo),
      menu: list(
        h?.menu,
        (m) => ({ label: m.label, href: m.link, children: links(m.children, []) }),
        d.header.menu.map((m) => ({ label: m.label, href: m.link, children: links(m.children, []) })),
      ),
      searchPlaceholder: str(h?.searchPlaceholder, d.header.searchPlaceholder),
    },
    footer: {
      logo: img(f?.logo),
      blurb: str(f?.blurb, d.footer.blurb),
      showSocials: f?.showSocials ?? true,
      navigateTitle: str(f?.navigateTitle, d.footer.navigateTitle),
      navigateLinks: links(f?.navigateLinks, d.footer.navigateLinks),
      hoursTitle: str(f?.hoursTitle, d.footer.hoursTitle),
      resourcesTitle: str(f?.resourcesTitle, d.footer.resourcesTitle),
      resourcesLinks: links(f?.resourcesLinks, d.footer.resourcesLinks),
    },
  };
});

export const getHomepage = cached(
  "homepage-sections",
  [TAGS.homepage, TAGS.media, TAGS.brands],
  async (locale: Locale = "en"): Promise<HomepageContent> => {
    const g = await (await payload()).findGlobal({
      slug: "homepage",
      // 2 reaches the logos of the brands on the logo wall; products only need their slug
      depth: 2,
      locale,
      populate: {
        motorcycles: { slug: true },
        "rider-gear": { slug: true },
        accessories: { slug: true },
      },
    });
    const d = pageDefaults(locale).homepage;
    const heading = (
      v: { kicker?: string | null; title?: string | null; lead?: string | null } | undefined,
      dv: { kicker: string; title: string; lead?: string },
    ) => ({
      kicker: str(v?.kicker, dv.kicker),
      title: str(v?.title, dv.title),
      lead: dv.lead === undefined ? undefined : str(v?.lead, dv.lead),
    });
    const { categories: cat, brandWall: bw, services: sv, arrivals: ar, whyUs: wu, howItWorks: hw, cta } = g;

    return {
      categories: {
        ...heading(cat, d.categories),
        seeMore: str(cat?.seeMoreLabel, d.categories.seeMoreLabel),
        cards: list(
          cat?.cards,
          (c) => ({ title: c.title, blurb: c.blurb ?? "", href: c.link, image: url(c.image) }),
          d.categories.cards.map((c) => ({ title: c.title, blurb: c.blurb, href: c.link })),
        ),
      },
      brandWall: {
        ...heading(bw, d.brandWall),
        searchPlaceholder: str(bw?.searchPlaceholder, d.brandWall.searchPlaceholder),
        keywords: (bw?.keywords ?? []).map((k) => ({
          label: k.keyword,
          sub: k.description ?? "",
          href: localeHref(locale, k.link),
        })),
        brands: bw?.logos?.length
          ? bw.logos
              .filter((b) => typeof b === "object")
              .map((b): Brand => ({ name: b.name, logo: url(b.logo), href: `/${b.catalogue}` as Brand["href"] }))
          : null,
      },
      services: {
        ...heading(sv, d.services),
        whatsappLabel: str(sv?.whatsappLabel, d.services.whatsappLabel),
        items: list(
          sv?.items,
          (i) => ({
            title: i.title,
            points: i.points ?? [],
            image: img(i.image),
            imageAlt: i.imageAlt ?? "",
            message: i.message ?? "",
            linkLabel: i.linkLabel ?? "",
            href: i.link ?? "",
          }),
          d.services.items.map(({ link, ...i }) => ({ ...i, href: link })),
        ),
      },
      arrivals: {
        ...heading(ar, d.arrivals),
        viewAll: str(ar?.viewAllLabel, d.arrivals.viewAllLabel),
        bikesTitle: str(ar?.bikesTitle, d.arrivals.bikesTitle),
        bikesHref: str(ar?.bikesLink, d.arrivals.bikesLink),
        gearTitle: str(ar?.gearTitle, d.arrivals.gearTitle),
        gearHref: str(ar?.gearLink, d.arrivals.gearLink),
        bikeSlugs: (ar?.bikes ?? []).flatMap((b) => (typeof b === "object" ? [b.slug] : [])),
        gear: (ar?.gear ?? []).flatMap((r) =>
          typeof r.value === "object" ? [{ collection: r.relationTo, slug: r.value.slug }] : [],
        ),
      },
      whyUs: {
        ...heading(wu, d.whyUs),
        items: list(wu?.items, (i) => ({ title: i.title, body: i.body ?? "", icon: i.icon }), d.whyUs.items),
      },
      howItWorks: {
        ...heading(hw, d.howItWorks),
        tabs: list(
          hw?.tabs,
          (t) => ({
            label: t.label,
            steps: (t.steps ?? []).map((s) => ({ title: s.title, body: s.body ?? "", icon: s.icon })),
          }),
          d.howItWorks.tabs,
        ),
      },
      cta: {
        title: str(cta?.title, d.cta.title),
        body: str(cta?.body, d.cta.body),
        ctaLabel: str(cta?.ctaLabel, d.cta.ctaLabel),
        message: str(cta?.message, d.cta.message),
        secondaryLabel: str(cta?.secondaryLabel, d.cta.secondaryLabel),
        secondaryHref: str(cta?.secondaryLink, d.cta.secondaryLink),
      },
    };
  },
);

export type ShopPageKey = "motorcycles" | "riderGear" | "accessories";

export const getShopPage = cached("shop-pages", [TAGS["shop-pages"]], async (key: ShopPageKey, locale: Locale = "en") => {
  const g = await (await payload()).findGlobal({ slug: "shop-pages", locale });
  const d = pageDefaults(locale).shopPages[key];
  // The three tabs share one shape; only the choice of `source` differs
  const page = g[key] as
    | { intro?: string | null; filters?: NonNullable<NonNullable<typeof g.motorcycles>["filters"]> | null }
    | undefined;
  return {
    intro: str(page?.intro, d.intro),
    filters: list(
      page?.filters,
      (f): FilterSpec => ({
        title: f.title,
        source: f.source,
        options: (f.options ?? []).map((o) => ({
          label: o.label ?? undefined,
          value: o.value ?? undefined,
          min: o.min ?? undefined,
          max: o.max ?? undefined,
        })),
      }),
      d.filters as FilterSpec[],
    ),
  };
});

export const getSellPage = cached("sell-page", [TAGS["sell-page"], TAGS.media], async (locale: Locale = "en"): Promise<SellPageContent> => {
  const g = await (await payload()).findGlobal({ slug: "sell-page", depth: 1, locale });
  const d = pageDefaults(locale).sellPage;
  const { hero: h, requirements: r, branches: b, finalCta: c } = g;
  return {
    hero: {
      eyebrow: str(h?.eyebrow, d.hero.eyebrow),
      title: str(h?.title, d.hero.title),
      lead: str(h?.lead, d.hero.lead),
      image: img(h?.image),
      imageAlt: str(h?.imageAlt, d.hero.imageAlt),
      sellLabel: str(h?.sellLabel, d.hero.sellLabel),
      tradeInLabel: str(h?.tradeInLabel, d.hero.tradeInLabel),
      sellMessage: str(h?.sellMessage, d.hero.sellMessage),
      tradeInMessage: str(h?.tradeInMessage, d.hero.tradeInMessage),
    },
    steps: list(g.steps, (s) => ({ title: s.title, body: s.body ?? "" }), d.steps),
    requirements: {
      kicker: str(r?.kicker, d.requirements.kicker),
      title: str(r?.title, d.requirements.title),
      lead: str(r?.lead, d.requirements.lead),
      items: list(r?.items, (i) => ({ title: i.title, body: i.body ?? "", icon: i.icon }), d.requirements.items),
    },
    branches: {
      kicker: str(b?.kicker, d.branches.kicker),
      title: str(b?.title, d.branches.title),
      lead: str(b?.lead, d.branches.lead),
    },
    finalCta: {
      title: str(c?.title, d.finalCta.title),
      body: str(c?.body, d.finalCta.body),
      ctaLabel: str(c?.ctaLabel, d.finalCta.ctaLabel),
    },
  };
});

export const getAboutPage = cached("about-page", [TAGS["about-page"], TAGS.media], async (locale: Locale = "en"): Promise<AboutPageContent> => {
  const g = await (await payload()).findGlobal({ slug: "about-page", depth: 1, locale });
  const d = pageDefaults(locale).aboutPage;
  return {
    eyebrow: str(g.eyebrow, d.eyebrow),
    title: str(g.title, d.title),
    intro: paragraphs(str(g.intro, d.intro)),
    image: img(g.image),
    imageAlt: str(g.imageAlt, d.imageAlt),
  };
});

export const getLegalPages = cached("legal-pages", [TAGS["legal-pages"]], async (locale: Locale = "en") => {
  const g = await (await payload()).findGlobal({ slug: "legal-pages", locale });
  return {
    disclaimer: (g.disclaimer ?? undefined) as RichTextValue | undefined,
    privacy: (g.privacy ?? undefined) as RichTextValue | undefined,
  };
});

/* ---------- derived ---------- */

/** Flat search index across all four catalogues. */
export async function getSearchIndex(lang: Locale = "en"): Promise<SearchEntry[]> {
  const [bikes, gear, accessories, phones] = await Promise.all([
    getMotorcycles(),
    getRiderGear(),
    getAccessories(),
    getPhones(),
  ]);
  const t = getDictionary(lang).common.search;
  const to = (path: string) => localePath(lang, path);
  return [
    ...bikes.map((m) => ({
      label: `${m.brand} ${m.model}`,
      sub: `${t.motorcycle} · ${m.type} · ${m.cc}cc`,
      href: to(`/motorcycles/${m.slug}`),
    })),
    ...gear.map((g) => ({
      label: g.name,
      sub: `${t.riderGear} · ${g.gearType}`,
      href: to(`/rider-gear/${g.slug}`),
    })),
    ...accessories.map((a) => ({
      label: a.name,
      sub: `${t.accessory} · ${a.accessoryType}`,
      href: to(`/accessories/${a.slug}`),
    })),
    // Handsets are sold from one page rather than a page each, so every model
    // points at the same route — searching "iPhone" or "Galaxy" has to reach
    // it (R5 slide 2).
    ...phones.map((p) => ({
      label: p.name,
      sub: `${t.smartphone} · ${p.make}`,
      href: to("/smartphone"),
    })),
  ];
}

/**
 * Every product page a cart line is allowed to point at.
 *
 * The cart is kept in localStorage, so it outlives the catalogue: a line
 * saved earlier can name a product that has since been removed or
 * re-slugged. The cart page hands this list to the client so those lines are
 * flagged instead of linked.
 */
export async function getProductPaths(): Promise<string[]> {
  const [bikes, gear, accessories] = await Promise.all([
    getMotorcycles(),
    getRiderGear(),
    getAccessories(),
  ]);
  return [
    "/smartphone",
    // Cart lines saved before the Smartphone page existed; the old URL still
    // redirects there.
    "/iphone-17",
    ...bikes.map((m) => `/motorcycles/${m.slug}`),
    ...gear.map((g) => `/rider-gear/${g.slug}`),
    ...accessories.map((a) => `/accessories/${a.slug}`),
  ];
}
