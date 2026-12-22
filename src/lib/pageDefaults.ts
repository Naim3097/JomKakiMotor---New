/**
 * The wording the site shipped with, in the shape of the CMS fields that
 * now hold it (Header & footer, Homepage sections, Shop pages, Sell page,
 * Smartphone page, About page).
 *
 * Two uses:
 *  - payload/fillPageContent.ts writes it into empty CMS fields, in English
 *    and Bahasa Malaysia, so editors start from the live wording;
 *  - lib/cms.ts falls back to it for any field still empty, so the site
 *    never shows a blank heading.
 *
 * Text comes from the dictionaries in src/i18n/messages; only structure
 * (links, icons, filter ranges) is written here.
 */
import { getDictionary, type Locale } from "@/i18n";

export function pageDefaults(lang: Locale) {
  const { common, home, catalogue, services, info } = getDictionary(lang);
  const nav = common.nav;
  const link = (label: string, href: string) => ({ label, link: href });

  const navigation = {
    header: {
      menu: [
        { ...link(nav.home, "/"), children: [] },
        {
          ...link(nav.shop, "/motorcycles"),
          children: [
            link(nav.motorcycles, "/motorcycles"),
            link(nav.riderGear, "/rider-gear"),
            link(nav.accessories, "/accessories"),
          ],
        },
        { ...link(nav.sell, "/sell"), children: [] },
        { ...link(nav.smartphone, "/smartphone"), children: [] },
        { ...link(nav.aboutUs, "/about-us"), children: [] },
        { ...link(nav.faq, "/faq"), children: [] },
        { ...link(nav.blog, "/blog"), children: [] },
        { ...link(nav.contactUs, "/contact"), children: [] },
      ],
      searchPlaceholder: common.search.placeholder,
    },
    footer: {
      blurb: common.footer.blurb,
      showSocials: true,
      navigateTitle: common.footer.navigate,
      navigateLinks: [
        link(nav.motorcycles, "/motorcycles"),
        link(nav.riderGear, "/rider-gear"),
        link(nav.accessories, "/accessories"),
        link(nav.roadTax, "/road-tax"),
        link(nav.smartphone, "/smartphone"),
        link(nav.sellTradeIn, "/sell"),
        link(nav.aboutUs, "/about-us"),
        link(nav.contactUs, "/contact"),
      ],
      hoursTitle: common.footer.hours,
      resourcesTitle: common.footer.resources,
      resourcesLinks: [
        link(nav.blog, "/blog"),
        link(nav.faq, "/faq"),
        link(nav.disclaimer, "/disclaimer-notice"),
        link(nav.privacy, "/privacy-notice"),
      ],
    },
  };

  const s = home.services;
  const homepage = {
    categories: {
      kicker: home.categories.kicker,
      title: home.categories.title,
      seeMoreLabel: home.categories.seeMore,
      cards: [
        { title: nav.motorcycles, link: "/motorcycles", blurb: home.categories.blurbs.motorcycles },
        { title: nav.riderGear, link: "/rider-gear", blurb: home.categories.blurbs.riderGear },
        { title: nav.accessories, link: "/accessories", blurb: home.categories.blurbs.accessories },
      ],
    },
    brandWall: {
      kicker: home.brands.kicker,
      title: home.brands.title,
      searchPlaceholder: home.brands.searchPlaceholder,
      keywords: [] as { keyword: string; description?: string; link: string }[],
    },
    services: {
      kicker: s.kicker,
      title: s.title,
      whatsappLabel: s.startOnWhatsApp,
      items: [
        { ...s.sell, message: common.whatsapp.sell, link: "/sell" },
        { ...s.roadTax, message: common.whatsapp.roadTax, link: "/road-tax" },
        { ...s.tradeIn, message: common.whatsapp.tradeIn, link: "/sell" },
      ].map(({ title, points, linkLabel, alt, message, link }) => ({
        title,
        points: [...points],
        imageAlt: alt,
        message,
        linkLabel,
        link,
      })),
    },
    arrivals: {
      kicker: home.arrivals.kicker,
      title: home.arrivals.title,
      lead: home.arrivals.lead,
      viewAllLabel: home.arrivals.viewAll,
      bikesTitle: home.arrivals.latestBikes,
      bikesLink: "/motorcycles",
      gearTitle: home.arrivals.latestGear,
      gearLink: "/accessories",
    },
    whyUs: {
      kicker: home.whyUs.kicker,
      title: home.whyUs.title,
      items: home.whyUs.items.map((w, i) => ({
        title: w.title,
        body: w.body,
        icon: ["wallet", "badgeCheck", "chat", "grid"][i] ?? "checkCircle",
      })),
    },
    howItWorks: {
      kicker: home.howItWorks.kicker,
      title: home.howItWorks.title,
      lead: home.howItWorks.lead,
      tabs: (
        [
          ["buy", ["form", "evaluate", "sign", "key"]],
          ["sell", ["calendar", "inspect", "offer", "paid"]],
          ["tradeIn", ["calendar", "bike", "documents", "showroom"]],
        ] as const
      ).map(([key, icons]) => ({
        label: home.howItWorks.tabs[key],
        steps: home.howItWorks.steps[key].map((step, i) => ({ ...step, icon: icons[i] })),
      })),
    },
    cta: {
      title: home.cta.title,
      body: home.cta.body,
      ctaLabel: home.cta.whatsapp,
      message: home.cta.waMessage,
      secondaryLabel: home.cta.browse,
      secondaryLink: "/motorcycles",
    },
  };

  const f = catalogue.facets;
  const text = (values: string[], labels?: Record<string, string>) =>
    values.map((value) => ({ value, label: labels?.[value] ?? value }));
  const range = (label: string, min?: number, max?: number) => ({ label, min, max });
  const availability = text(["In Stock", "Pre-Order", "Out of Stock"], common.availability);
  const pb = catalogue.priceBands;
  const db = catalogue.depositBands;
  const yb = catalogue.yearBands;

  const shopPages = {
    motorcycles: {
      intro: catalogue.motorcycles.blurb,
      filters: [
        // Empty: every brand with a bike on sale, in the Brands order
        { title: f.brand, source: "brand", options: [] },
        {
          title: f.type,
          source: "type",
          options: text(["Underbone", "Scooter", "Cafe Racer", "Mini-sport", "Sport", "Naked"]),
        },
        {
          title: f.deposit,
          source: "deposit",
          options: [
            range(db["No Deposit Required"], undefined, 0),
            range(db["RM100 - RM1,000"], 1, 1000),
            range(db["RM1,000 - RM5,000"], 1001, 5000),
            range(db["Over RM5,000"], 5001),
          ],
        },
        {
          title: f.year,
          source: "year",
          options: [
            range(yb["Latest Models (2026 - Present)"], 2026),
            range(yb["Older Models (Before 2026)"], undefined, 2025),
          ],
        },
        { title: f.availability, source: "availability", options: availability },
      ],
    },
    riderGear: {
      intro: catalogue.riderGear.blurb,
      filters: [
        { title: f.brand, source: "brand", options: text(["KYT", "ARC", "Yamaha", "SGV", "BOGO"]) },
        {
          title: f.type,
          source: "type",
          options: text(["Helmet", "Helmet Spoiler", "Helmet Visor", "Raincoat"]),
        },
        { title: f.size, source: "size", options: text(["M", "L", "XL", "XXL"]) },
        {
          title: f.price,
          source: "price",
          options: [
            range(pb["Under RM100"], undefined, 99.99),
            range(pb["RM100 – RM500"], 100, 500),
            range(pb["Over RM500"], 500.01),
          ],
        },
      ],
    },
    accessories: {
      intro: catalogue.accessories.blurb,
      filters: [
        { title: f.brand, source: "brand", options: text(["PPR", "ENKEI", "AEROX THAI"]) },
        { title: f.type, source: "type", options: text(["Sport Rims", "Fork Lay"]) },
        {
          title: f.compatibleModel,
          source: "model",
          options: text(["Yamaha Y15ZR", "Yamaha Y125Z", "Yamaha LC135", "Yamaha NVX"]),
        },
        {
          title: f.price,
          source: "price",
          options: [
            range(pb["RM100 - RM200"], 100, 200),
            range(pb["RM200 - RM300"], 200.01, 300),
            range(pb["RM300 - RM400"], 300.01, 400),
            range(pb["Over RM400"], 400.01),
          ],
        },
      ],
    },
  };

  const sell = services.sell;
  const sellPage = {
    hero: {
      eyebrow: sell.hero.eyebrow,
      title: sell.hero.title,
      lead: sell.hero.lead,
      imageAlt: sell.hero.imageAlt,
      sellLabel: sell.hero.sellCta,
      tradeInLabel: sell.hero.tradeInCta,
      sellMessage: common.whatsapp.sell,
      tradeInMessage: common.whatsapp.tradeIn,
    },
    steps: sell.steps.map((step) => ({ ...step })),
    requirements: {
      kicker: sell.requirements.kicker,
      title: sell.requirements.title,
      lead: sell.requirements.lead,
      items: (
        [
          ["settled", "fileCheck"],
          ["original", "shieldCheck"],
          ["engine", "gauge"],
        ] as const
      ).map(([key, icon]) => ({ ...sell.requirements.items[key], icon })),
    },
    branches: { ...sell.branches },
    finalCta: { title: sell.finalCta.title, body: sell.finalCta.body, ctaLabel: sell.finalCta.cta },
  };

  const phone = services.smartphone;
  const smartphonePage = {
    notice: phone.notice,
    hero: {
      eyebrow: phone.hero.eyebrow,
      title: phone.hero.title,
      lead: phone.hero.lead,
      ctaLabel: phone.hero.cta,
    },
    collection: {
      kicker: phone.collection.kicker,
      title: phone.collection.title,
      lead: phone.collection.lead,
      hours: phone.collection.hours,
      phones: phone.collection.phones,
      bring: phone.collection.bring,
      ctaLabel: phone.collection.cta,
      mapQuery: "JomKaki Motor Satok Kuching",
    },
    finalCta: { title: phone.finalCta.title, body: phone.finalCta.body, ctaLabel: phone.finalCta.cta },
  };

  const about = info.about;
  const aboutPage = {
    eyebrow: about.eyebrow,
    title: about.title,
    intro: about.intro.join("\n\n"),
    imageAlt: about.heroAlt,
  };

  return { navigation, homepage, shopPages, sellPage, smartphonePage, aboutPage };
}

export type PageDefaults = ReturnType<typeof pageDefaults>;
