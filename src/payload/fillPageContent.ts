/**
 * Fills the editable page sections (Header & footer, Homepage sections, Shop
 * pages, Sell page, Smartphone page, About page) with the wording and
 * pictures the site already shows, in English and Bahasa Malaysia, so
 * editors start from the live page rather than empty boxes.
 *
 * Only empty sections are filled. A section an editor has already written
 * in is left alone, so running this again is safe. Called by the migration
 * that added these sections, and by `npm run seed`.
 */
import fs from "fs";
import path from "path";
import type { GlobalSlug, Payload, PayloadRequest } from "payload";
import { pageDefaults, type PageDefaults } from "@/lib/pageDefaults";

const GLOBALS: { slug: GlobalSlug; key: keyof PageDefaults }[] = [
  { slug: "navigation", key: "navigation" },
  { slug: "homepage", key: "homepage" },
  { slug: "shop-pages", key: "shopPages" },
  { slug: "sell-page", key: "sellPage" },
  { slug: "smartphone-page", key: "smartphonePage" },
  { slug: "about-page", key: "aboutPage" },
];

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

/** Nothing typed in yet: no text, no rows, no picture. Ticks don't count. */
function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined || v === "") return true;
  if (typeof v === "boolean") return true;
  if (Array.isArray(v)) return v.length === 0;
  if (isObject(v)) return Object.entries(v).every(([k, x]) => k === "id" || isEmpty(x));
  return false;
}

/**
 * The English document with its text swapped for the Malay wording. Rows
 * keep their ids, so the Malay is stored on the same rows as the English
 * rather than replacing them.
 */
function overlay(saved: unknown, ms: unknown): unknown {
  if (ms === undefined) return saved;
  if (Array.isArray(ms) && Array.isArray(saved)) {
    if (ms.every((x) => !isObject(x))) return ms; // a plain list, e.g. ticked points
    return saved.map((row, i) => overlay(row, ms[i]));
  }
  if (isObject(ms) && isObject(saved)) {
    const out: Json = { ...saved };
    for (const [k, v] of Object.entries(ms)) out[k] = overlay(saved[k], v);
    return out;
  }
  return ms;
}

/** Artwork the pages used before it was editable, under public/. */
const PICTURES = {
  riderGearCard: { file: "images/home/category-rider-gear.jpg", alt: "KYT helmet" },
  services: [
    { file: "images/home/service-sell.jpg" },
    { file: "images/home/service-roadtax.jpg" },
    { file: "images/home/service-tradein.jpg" },
  ],
  sellHero: { file: "brand/sell-hero.png" },
  aboutHero: { file: "brand/about-hero.jpg" },
  phoneDesktop: { file: "brand/hero-2-desktop.jpg", alt: "Apple and Samsung flagship smartphones" },
  phoneMobile: { file: "brand/hero-2-mobile.jpg", alt: "Apple and Samsung flagship smartphones" },
};

export async function fillPageContent(payload: Payload, req?: Partial<PayloadRequest>): Promise<void> {
  const log = (m: string) => payload.logger.info(`page content: ${m}`);
  const en = pageDefaults("en");
  const ms = pageDefaults("ms");

  /** Reuses an earlier upload of the same file; never fails the run. */
  const picture = async (file: string, alt: string): Promise<number | undefined> => {
    try {
      const filePath = path.resolve(process.cwd(), "public", file);
      if (!fs.existsSync(filePath)) return undefined;
      const filename = path.basename(file);
      const { docs } = await payload.find({
        collection: "media",
        where: { filename: { equals: filename } },
        limit: 1,
        depth: 0,
        req,
      });
      if (docs[0]) return docs[0].id;
      const doc = await payload.create({ collection: "media", data: { alt }, filePath, req });
      return doc.id;
    } catch (err) {
      payload.logger.warn(`page content: could not upload ${file}: ${String(err)}`);
      return undefined;
    }
  };

  /** The card photo the homepage showed: the first product photo of a shop. */
  const firstPhoto = async (collection: "motorcycles" | "accessories") => {
    const { docs } = await payload.find({
      collection,
      where: { and: [{ _status: { equals: "published" } }, { image: { exists: true } }] },
      sort: "createdAt",
      limit: 1,
      depth: 0,
      req,
    });
    const image = docs[0]?.image;
    return typeof image === "number" ? image : undefined;
  };

  /** English defaults plus the pictures, for the sections about to be filled. */
  const withPictures = async (key: keyof PageDefaults, keys: string[]): Promise<Json> => {
    const data = structuredClone(en[key]) as Json;
    const want = (k: string) => keys.includes(k);
    if (key === "homepage") {
      const h = data as unknown as PageDefaults["homepage"] & Json;
      if (want("categories")) {
        const [bike, gear, rim] = [
          await firstPhoto("motorcycles"),
          await picture(PICTURES.riderGearCard.file, PICTURES.riderGearCard.alt),
          await firstPhoto("accessories"),
        ];
        h.categories.cards = h.categories.cards.map((c, i) => ({ ...c, image: [bike, gear, rim][i] }));
      }
      if (want("services")) {
        const items = [];
        for (const [i, item] of h.services.items.entries()) {
          const file = PICTURES.services[i]?.file;
          items.push({ ...item, image: file ? await picture(file, item.imageAlt) : undefined });
        }
        h.services.items = items;
      }
    }
    if (key === "sellPage" && want("hero")) {
      const s = data as unknown as PageDefaults["sellPage"] & Json;
      (s.hero as Json).image = await picture(PICTURES.sellHero.file, s.hero.imageAlt);
    }
    if (key === "aboutPage" && want("image")) {
      data.image = await picture(PICTURES.aboutHero.file, String(data.imageAlt));
    }
    if (key === "smartphonePage" && want("hero")) {
      const hero = (data as Json).hero as Json;
      hero.desktop = await picture(PICTURES.phoneDesktop.file, PICTURES.phoneDesktop.alt);
      hero.mobile = await picture(PICTURES.phoneMobile.file, PICTURES.phoneMobile.alt);
    }
    return Object.fromEntries(keys.map((k) => [k, data[k]]));
  };

  for (const { slug, key } of GLOBALS) {
    try {
      const current = (await payload.findGlobal({ slug, locale: "en", fallbackLocale: false, depth: 0, req })) as unknown as Json;
      const keys = Object.keys(en[key]).filter((k) => isEmpty(current[k]));
      // The About picture has no default text to go with it, so it is checked on its own
      if (key === "aboutPage" && isEmpty(current.image) && !keys.includes("image")) keys.push("image");
      if (!keys.length) continue;

      await payload.updateGlobal({ slug, locale: "en", data: await withPictures(key, keys), depth: 0, req });

      const saved = (await payload.findGlobal({ slug, locale: "en", fallbackLocale: false, depth: 0, req })) as unknown as Json;
      const msDefaults = ms[key] as Json;
      const msData = Object.fromEntries(
        keys.filter((k) => k in msDefaults).map((k) => [k, overlay(saved[k], msDefaults[k])]),
      );
      if (Object.keys(msData).length) {
        await payload.updateGlobal({ slug, locale: "ms", data: msData, depth: 0, req });
      }
      log(`${slug}: filled ${keys.join(", ")}`);
    } catch (err) {
      // One section that cannot be filled must not stop the others (or a deploy)
      payload.logger.warn(`page content: ${slug} not filled: ${String(err)}`);
    }
  }
}
