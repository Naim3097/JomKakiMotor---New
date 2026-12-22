/**
 * One-off import of the site's original content into the CMS.
 *
 * Reads the site's original hard-coded data (scripts/seed-data/data/*.ts) and
 * its images (scripts/seed-data/public/, then public/),
 * and creates every record through Payload — so images land wherever the
 * environment points uploads (Vercel Blob with BLOB_READ_WRITE_TOKEN set,
 * ./media without it).
 *
 *   npm run seed            import into an empty database
 *   npm run seed -- reset   delete all content and media first, then import
 *
 * Users are never touched. Without `reset` the script refuses to run when
 * the catalogue already has products, so it cannot create duplicates.
 *
 * Content is created in English. Bahasa Malaysia falls back to English
 * until an editor adds the translation in the admin.
 */
import config from "@payload-config";
import { convertMarkdownToLexical, editorConfigFactory } from "@payloadcms/richtext-lexical";
import fs from "fs";
import path from "path";
import { getPayload, type CollectionSlug, type Payload } from "payload";

import { ACCESSORIES } from "./seed-data/data/accessories";
import {
  BUYING_FAQS,
  PHONE_FAQS,
  ROADTAX_FAQS,
  SELL_PAGE_FAQS,
  SELLING_FAQS,
  SHOP_FAQS,
} from "./seed-data/data/faqs";
import { HERO_SLIDES } from "./seed-data/data/heroSlides";
import { applyMalay } from "./malay";
import { fillPageContent } from "../src/payload/fillPageContent";
import { DISCLAIMER_NOTICE, PRIVACY_NOTICE, type LegalBlock } from "./seed-data/data/legal";
import { MOTORCYCLES } from "./seed-data/data/motorcycles";
import { PHONE_FINANCING, PHONE_MODELS, PHONE_STEPS, PHONE_WHY } from "./seed-data/data/phones";
import { POSTS } from "./seed-data/data/posts";
import { REVIEWS, REVIEWS_PROFILE_URL } from "./seed-data/data/reviews";
import { RIDER_GEAR } from "./seed-data/data/riderGear";
import {
  BRAND_CATALOGUE,
  BRAND_LOGOS,
  BRANCHES,
  BRANDS,
  COPYRIGHT,
  EMAIL,
  FINANCING_PARTNERS,
  HOURS,
  PARTNER_LOGOS,
  SOCIALS,
  WHATSAPP_IPHONE,
  WHATSAPP_MOTOR,
} from "./seed-data/data/site";
import type { CatalogueProduct } from "./seed-data/data/types";
import type { Homepage } from "../src/payload-types";

type Slide = NonNullable<Homepage["heroSlides"]>[number];

/**
 * Images are looked up in scripts/seed-data/public first — where the
 * originals moved once the site started serving them from the CMS — and
 * then in public/, for artwork the pages still use directly.
 */
const IMAGE_DIRS = [
  path.resolve(process.cwd(), "scripts/seed-data/public"),
  path.resolve(process.cwd(), "public"),
];
const reset = process.argv.slice(2).includes("reset");

const CONTENT: CollectionSlug[] = [
  "motorcycles",
  "rider-gear",
  "accessories",
  "phones",
  "posts",
  "faqs",
  "reviews",
  "branches",
  "brands",
  "financing-partners",
  "media",
  "payload-folders",
];

const paras = (p?: string[]) => (p ?? []).join("\n\n");

async function main() {
  const payload = await getPayload({ config });
  const log = (m: string) => payload.logger.info(m);

  /* ---------- guard / reset ---------- */
  if (reset) {
    // Banner slides require their artwork, so the database refuses to delete
    // an image a slide still uses. Empty the slides first, below validation
    // (the admin itself insists on at least one slide).
    await payload.db.updateGlobal({ slug: "homepage", data: { heroSlides: [] }, req: {} });
    for (const collection of CONTENT) {
      const { docs } = await payload.find({ collection, limit: 0, pagination: false, depth: 0 });
      // Delete one at a time so upload hooks remove the stored files too
      for (const d of docs) await payload.delete({ collection, id: d.id });
      if (docs.length) log(`reset: removed ${docs.length} from ${collection}`);
    }
  } else {
    const { totalDocs } = await payload.count({ collection: "motorcycles" });
    if (totalDocs > 0) {
      payload.logger.error("The catalogue already has products. Re-run with `reset` to replace everything.");
      process.exit(1);
    }
  }

  /* ---------- media ---------- */
  const folders = new Map<string, number>();
  const folderId = async (name: string) => {
    if (!folders.has(name)) {
      const f = await payload.create({ collection: "payload-folders", data: { name, folderType: ["media"] } });
      folders.set(name, f.id as number);
    }
    return folders.get(name)!;
  };

  const media = new Map<string, number>();
  const missing: string[] = [];
  /** Uploads public/<src> once and returns its media id (undefined if the file is missing). */
  const upload = async (src: string | undefined, alt: string, folder: string) => {
    if (!src) return undefined;
    if (media.has(src)) return media.get(src);
    const filePath = IMAGE_DIRS.map((d) => path.join(d, src)).find((f) => fs.existsSync(f));
    if (!filePath) {
      missing.push(src);
      return undefined;
    }
    const doc = await payload.create({
      collection: "media",
      data: { alt, folder: await folderId(folder) },
      filePath,
    });
    media.set(src, doc.id as number);
    if (media.size % 50 === 0) log(`media: ${media.size} uploaded`);
    return doc.id as number;
  };

  /* ---------- rich text ---------- */
  const editorConfig = await editorConfigFactory.default({ config: payload.config });
  const lexical = (markdown: string) => convertMarkdownToLexical({ editorConfig, markdown });

  const legalMarkdown = (blocks: LegalBlock[]) =>
    blocks
      .map((b) =>
        [
          b.heading ? `## ${b.heading}` : "",
          paras(b.paras),
          (b.bullets ?? []).map((x) => `- ${x}`).join("\n"),
          paras(b.after),
        ]
          .filter(Boolean)
          .join("\n\n"),
      )
      .join("\n\n");

  /* ---------- brands & partners ---------- */
  const brandIds = new Map<string, number>();
  for (const [i, name] of BRANDS.entries()) {
    const doc = await payload.create({
      collection: "brands",
      data: {
        name,
        order: i,
        catalogue: (BRAND_CATALOGUE[name]?.slice(1) ?? "motorcycles") as "motorcycles",
        logo: await upload(BRAND_LOGOS[name], `${name} logo`, "Brand logos"),
      },
    });
    brandIds.set(name, doc.id as number);
  }
  /** Products may name a brand that is not on the brand wall. */
  const brandId = async (raw: string, catalogue: "motorcycles" | "rider-gear" | "accessories") => {
    // Products say "QJMotor" where the brand wall says "QJMOTOR": one brand,
    // under the brand-wall spelling, so the wall tile filters to its bikes.
    const name = [...brandIds.keys()].find((k) => k.toLowerCase() === raw.toLowerCase()) ?? raw;
    if (!brandIds.has(name)) {
      const doc = await payload.create({
        collection: "brands",
        data: { name, catalogue, order: 100 + brandIds.size },
      });
      brandIds.set(name, doc.id as number);
      log(`brand added (not on the brand wall): ${name}`);
    }
    return brandIds.get(name)!;
  };

  const partnerIds = new Map<string, number>();
  for (const [i, name] of FINANCING_PARTNERS.entries()) {
    const doc = await payload.create({
      collection: "financing-partners",
      data: { name, order: i, logo: await upload(PARTNER_LOGOS[name], `${name} logo`, "Partner logos") },
    });
    partnerIds.set(name, doc.id as number);
  }
  log(`brands: ${brandIds.size}, financing partners: ${partnerIds.size}`);

  /* ---------- shared product photo fields ---------- */
  const photos = async (
    p: { image?: string; images?: string[]; colours?: string[]; colourImages?: Record<string, string> },
    name: string,
    folder: string,
  ) => {
    const gallery: number[] = [];
    for (const src of p.images ?? []) {
      const id = await upload(src, name, folder);
      if (id) gallery.push(id);
    }
    const colours = [];
    for (const c of p.colours ?? []) {
      colours.push({ name: c, image: await upload(p.colourImages?.[c], `${name} in ${c}`, folder) });
    }
    return { image: await upload(p.image, name, folder), gallery, colours };
  };

  /* ---------- motorcycles ---------- */
  for (const m of MOTORCYCLES) {
    const name = `${m.brand} ${m.model}`;
    await payload.create({
      collection: "motorcycles",
      draft: false,
      data: {
        _status: "published",
        slug: m.slug,
        brand: await brandId(m.brand, "motorcycles"),
        model: m.model,
        type: m.type,
        cc: m.cc,
        year: m.year,
        price: m.price,
        deposit: m.deposit,
        monthly: m.monthly,
        availability: m.availability,
        arrival: m.arrival,
        popular: Boolean(m.popular),
        financingPartners: (m.financingPartners ?? []).map((n) => {
          const id = partnerIds.get(n);
          if (!id) throw new Error(`${m.slug}: unknown financing partner ${n}`);
          return id;
        }),
        ...(await photos(m, name, "Motorcycles")),
        highlights: m.highlights,
        description: paras(m.description),
        featureBlocks: m.featureBlocks,
        specs: m.specs,
      },
    });
  }
  log(`motorcycles: ${MOTORCYCLES.length}`);

  /* ---------- rider gear & accessories ---------- */
  const productData = async (
    p: CatalogueProduct,
    catalogue: "rider-gear" | "accessories",
    folder: string,
  ) => ({
    _status: "published" as const,
    slug: p.slug,
    name: p.name,
    brand: await brandId(p.brand, catalogue),
    price: p.price,
    availability: p.availability,
    arrival: p.arrival,
    shareVariant: p.shareVariant,
    ...(await photos(p, p.name, folder)),
    highlights: p.highlights,
    description: paras(p.description),
    specs: p.specs,
  });

  for (const g of RIDER_GEAR) {
    await payload.create({
      collection: "rider-gear",
      draft: false,
      data: {
        ...(await productData(g, "rider-gear", "Rider Gear")),
        gearType: g.gearType,
        sizes: g.sizes ?? [],
        colourSizes: g.colourSizes ?? [],
      },
    });
  }
  log(`rider gear: ${RIDER_GEAR.length}`);

  for (const a of ACCESSORIES) {
    await payload.create({
      collection: "accessories",
      draft: false,
      data: {
        ...(await productData(a, "accessories", "Accessories")),
        accessoryType: a.accessoryType,
        compatibleModels: a.compatibleModels ?? [],
        fitment: a.fitment ?? [],
      },
    });
  }
  log(`accessories: ${ACCESSORIES.length}`);

  /* ---------- phones ---------- */
  for (const [i, ph] of PHONE_MODELS.entries()) {
    await payload.create({
      collection: "phones",
      data: {
        name: ph.name,
        make: ph.make,
        order: i,
        storage: ph.storage,
        image: await upload(ph.image, ph.name, "Smartphones"),
      },
    });
  }
  log(`phones: ${PHONE_MODELS.length}`);

  /* ---------- branches ---------- */
  for (const [i, b] of BRANCHES.entries()) {
    await payload.create({
      collection: "branches",
      data: { name: b.name, code: b.id, region: b.region, address: b.address, mapUrl: b.mapUrl, staff: b.staff, order: i },
    });
  }
  log(`branches: ${BRANCHES.length}`);

  /* ---------- FAQs ---------- */
  const faqGroups = [
    ["shop", SHOP_FAQS],
    ["buying", BUYING_FAQS],
    ["selling", SELLING_FAQS],
    ["sell-page", SELL_PAGE_FAQS],
    ["phone", PHONE_FAQS],
    ["road-tax", ROADTAX_FAQS],
  ] as const;
  let faqCount = 0;
  for (const [group, list] of faqGroups) {
    for (const [i, f] of list.entries()) {
      await payload.create({
        collection: "faqs",
        data: { group, order: i, question: f.q, answer: paras(f.a) },
      });
      faqCount++;
    }
  }
  log(`faqs: ${faqCount}`);

  /* ---------- reviews ---------- */
  // The originals are placeholders written for the design; only real ones go in.
  const realReviews = REVIEWS.filter((r) => !r.isSample);
  for (const [i, r] of realReviews.entries()) {
    await payload.create({
      collection: "reviews",
      data: { name: r.name, rating: r.rating, text: r.text, order: i },
    });
  }
  log(`reviews: ${realReviews.length} imported, ${REVIEWS.length - realReviews.length} sample reviews skipped`);

  /* ---------- blog ---------- */
  for (const p of POSTS) {
    const markdown = p.sections
      .map((s) =>
        [
          s.heading ? `## ${s.heading}` : "",
          paras(s.paragraphs),
          (s.list ?? []).map((x) => `- ${x}`).join("\n"),
        ]
          .filter(Boolean)
          .join("\n\n"),
      )
      .join("\n\n");
    await payload.create({
      collection: "posts",
      draft: false,
      data: {
        _status: "published",
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        date: p.date,
        updated: p.updated,
        image: await upload(p.image, p.title, "Blog"),
        content: lexical(markdown),
      },
    });
  }
  log(`posts: ${POSTS.length}`);

  /* ---------- globals ---------- */
  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      whatsappMotor: WHATSAPP_MOTOR,
      whatsappPhone: WHATSAPP_IPHONE,
      email: EMAIL,
      hours: HOURS,
      // Footer order: KL & Selangor, then Sarawak
      socials: [SOCIALS.kl, SOCIALS.sarawak],
      reviewsProfileUrl: REVIEWS_PROFILE_URL,
      copyright: COPYRIGHT,
    },
  });

  const waLine = (href: string) => (href.includes(WHATSAPP_IPHONE) ? ("phone" as const) : ("motor" as const));
  const waMessage = (href: string) => new URL(href).searchParams.get("text") ?? "";
  const heroSlides: Slide[] = [];
  for (const s of HERO_SLIDES) {
    heroSlides.push({
      tag: s.tag,
      headline: s.headline,
      body: s.body,
      tone: s.tone,
      focus: s.focus as Slide["focus"],
      alt: s.alt,
      desktop: (await upload(s.desktop, s.alt, "Homepage banner"))!,
      mobile: (await upload(s.mobile, s.alt, "Homepage banner"))!,
      ctas: s.ctas.map((c) =>
        c.wa
          ? { label: c.label, kind: "whatsapp" as const, whatsappLine: waLine(c.href), message: waMessage(c.href) }
          : { label: c.label, kind: "link" as const, href: c.href },
      ),
    });
  }
  await payload.updateGlobal({ slug: "homepage", data: { heroSlides } });

  const financing = [];
  for (const f of PHONE_FINANCING) {
    financing.push({
      name: f.name,
      logo: await upload("logo" in f ? f.logo : undefined, `${f.name} logo`, "Partner logos"),
      tagline: f.tagline,
      points: f.points.map((p) => ({ title: p.title, body: p.body, icon: p.icon })),
    });
  }
  await payload.updateGlobal({
    slug: "smartphone-page",
    data: {
      financing,
      steps: PHONE_STEPS.map((s) => ({ title: s.title, icon: s.icon })),
      why: PHONE_WHY.map((s) => ({ title: s.title, icon: s.icon })),
    },
  });

  await payload.updateGlobal({
    slug: "legal-pages",
    data: {
      disclaimer: lexical(legalMarkdown(DISCLAIMER_NOTICE)),
      privacy: lexical(legalMarkdown(PRIVACY_NOTICE)),
    },
  });
  log("globals: site settings, homepage, smartphone page, legal pages");

  // Bahasa Malaysia drafts of the FAQs, banners, hours and smartphone page
  await applyMalay(payload);
  // Header & footer, homepage sections, shop filters, Sell/Smartphone/About pages
  await fillPageContent(payload);

  log(`done — ${media.size} images uploaded`);
  if (missing.length) {
    payload.logger.warn(`${missing.length} referenced images were not found:`);
    for (const m of missing) payload.logger.warn(`  ${m}`);
  }
  process.exit(0);
}

// `payload run` does not wait for un-awaited promises, so await at top level
try {
  await main();
} catch (err) {
  console.error(err);
  process.exit(1);
}
