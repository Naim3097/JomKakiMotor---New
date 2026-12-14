/**
 * Fills the CMS's Bahasa Malaysia ("ms") locale with the drafts in
 * seed-data/data/ms.ts: FAQs, homepage banners, opening hours, copyright
 * and the smartphone page. Called at the end of `npm run seed`, and on its
 * own by `npm run seed:ms` for a database imported before the drafts
 * existed.
 *
 * Only empty translations are filled: anything already written in Malay in
 * the CMS is left alone, so running it again is safe.
 */
import type { Payload } from "payload";
import {
  COPYRIGHT_MS,
  HERO_SLIDES_MS,
  HOURS_MS,
  PHONE_FAQS_MS,
  PHONE_FINANCING_MS,
  PHONE_STEPS_MS,
  PHONE_WHY_MS,
  ROADTAX_FAQS_MS,
  BUYING_FAQS_MS,
  SELLING_FAQS_MS,
  SELL_PAGE_FAQS_MS,
  SHOP_FAQS_MS,
} from "./seed-data/data/ms";

const paras = (p: string[]) => p.join("\n\n");
const MS = { locale: "ms" as const, fallbackLocale: false as const };

export async function applyMalay(payload: Payload): Promise<void> {
  const log = (m: string) => payload.logger.info(`ms: ${m}`);

  /* FAQs: paired with the English list by group and order */
  const groups = {
    shop: SHOP_FAQS_MS,
    buying: BUYING_FAQS_MS,
    selling: SELLING_FAQS_MS,
    "sell-page": SELL_PAGE_FAQS_MS,
    phone: PHONE_FAQS_MS,
    "road-tax": ROADTAX_FAQS_MS,
  } as const;
  let faqs = 0;
  for (const [group, list] of Object.entries(groups)) {
    const { docs } = await payload.find({
      collection: "faqs",
      where: { group: { equals: group } },
      sort: ["order", "createdAt"],
      limit: 100,
      ...MS,
    });
    for (const [i, doc] of docs.entries()) {
      const ms = list[i];
      if (!ms || doc.question) continue;
      await payload.update({
        collection: "faqs",
        id: doc.id,
        locale: "ms",
        data: { question: ms.q, answer: paras(ms.a) },
      });
      faqs++;
    }
  }
  log(`${faqs} FAQs`);

  /* Site settings: hours and copyright */
  const site = await payload.findGlobal({ slug: "site-settings", ...MS });
  if (!site.copyright) {
    await payload.updateGlobal({
      slug: "site-settings",
      locale: "ms",
      data: { hours: HOURS_MS, copyright: COPYRIGHT_MS },
    });
    log("opening hours, copyright");
  }

  /* Homepage banners: same rows, Malay text in the localized fields */
  const homeMs = await payload.findGlobal({ slug: "homepage", depth: 0, ...MS });
  const home = await payload.findGlobal({ slug: "homepage", depth: 0, locale: "en" });
  if (home.heroSlides?.length && !homeMs.heroSlides?.[0]?.headline) {
    await payload.updateGlobal({
      slug: "homepage",
      locale: "ms",
      data: {
        heroSlides: home.heroSlides.map((s, i) => {
          const ms = HERO_SLIDES_MS[i];
          if (!ms) return s;
          return {
            ...s,
            tag: ms.tag,
            headline: ms.headline,
            body: ms.body,
            alt: ms.alt,
            ctas: (s.ctas ?? []).map((c, j) => {
              const t = ms.ctas[j] as { label: string; message?: string } | undefined;
              return t ? { ...c, label: t.label, message: t.message ?? c.message } : c;
            }),
          };
        }),
      },
    });
    log("homepage banners");
  }

  /* Smartphone page */
  const phoneMs = await payload.findGlobal({ slug: "smartphone-page", depth: 0, ...MS });
  const phone = await payload.findGlobal({ slug: "smartphone-page", depth: 0, locale: "en" });
  if (!phoneMs.steps?.length) {
    await payload.updateGlobal({
      slug: "smartphone-page",
      locale: "ms",
      data: {
        financing: (phone.financing ?? []).map((f, i) => {
          const ms = PHONE_FINANCING_MS[i];
          if (!ms) return f;
          return {
            ...f,
            tagline: ms.tagline,
            points: (f.points ?? []).map(({ id: _id, ...p }, j) => ({ ...p, ...(ms.points[j] ?? {}) })),
          };
        }),
        steps: (phone.steps ?? []).map(({ id: _id, ...s }, i) => ({ ...s, title: PHONE_STEPS_MS[i] ?? s.title })),
        why: (phone.why ?? []).map(({ id: _id, ...s }, i) => ({ ...s, title: PHONE_WHY_MS[i] ?? s.title })),
      },
    });
    log("smartphone page");
  }
}
