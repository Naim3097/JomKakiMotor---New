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
  SiteSettings,
  SmartphonePageContent,
  StockRow,
} from "./types";
import type { SearchEntry } from "./catalog";
import { waLink } from "./whatsapp";
import { TAGS } from "./cacheTags";
import { slugify } from "@/payload/fields";

export { TAGS };

import { getDictionary, localePath } from "@/i18n";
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

function toMotorcycle(d: CmsMotorcycle): Motorcycle {
  const partners = (d.financingPartners ?? []).map(nameOf).filter(Boolean);
  return {
    slug: d.slug,
    brand: nameOf(d.brand),
    model: d.model,
    type: d.type,
    cc: d.cc,
    price: d.price ?? 0,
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

export const getMotorcycles = cached("motorcycles", [TAGS.motorcycles, TAGS.brands, TAGS["financing-partners"], TAGS.media, TAGS.branches], async (locale: Locale = "en") => {
  const { docs } = await (await payload()).find({
    collection: "motorcycles",
    where: published,
    sort: "createdAt",
    pagination: false,
    depth: 2,
    locale,
  });
  return docs.map(toMotorcycle);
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
  const social = (g: typeof s.sarawak) => ({
    label: g.label,
    facebook: g.facebook ?? undefined,
    instagram: g.instagram ?? undefined,
    tiktok: g.tiktok ?? undefined,
  });
  return {
    whatsappMotor: s.whatsappMotor,
    whatsappPhone: s.whatsappPhone,
    email: s.email,
    hours: (s.hours ?? []).map((h) => ({ days: h.days, time: h.time })),
    socials: { sarawak: social(s.sarawak), kl: social(s.kl) },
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

export const getSmartphonePage = cached("smartphone-page", [TAGS["smartphone-page"], TAGS.media], async (locale: Locale = "en") => {
  const g = await (await payload()).findGlobal({ slug: "smartphone-page", depth: 1, locale });
  return {
    financing: (g.financing ?? []).map((f) => ({
      name: f.name,
      logo: url(f.logo),
      tagline: f.tagline ?? "",
      points: (f.points ?? []).map((p) => ({ title: p.title, body: p.body, icon: p.icon })),
    })),
    steps: (g.steps ?? []).map((s) => ({ title: s.title, icon: s.icon })),
    why: (g.why ?? []).map((s) => ({ title: s.title, icon: s.icon })),
  } satisfies SmartphonePageContent;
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
