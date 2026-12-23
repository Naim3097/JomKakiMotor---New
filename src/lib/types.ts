import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

/**
 * Free text in the CMS (e.g. "Underbone", "Scooter"), matched by the Type
 * filter set up under Content → Shop pages.
 */
export type MotorcycleType = string;

export interface Motorcycle {
  slug: string;
  brand: string;
  model: string;
  type: MotorcycleType;
  cc: number;
  /**
   * Position in the range from cheapest (0) up, for "sort by price". The
   * price itself is not published (R4) and must not be added here: this
   * object is sent to the browser, where anyone can read it in the source.
   */
  priceRank: number;
  deposit: number;
  /** Instalment band as published, e.g. "3++" meaning the RM300s (R4) */
  monthly: string;
  year: number;
  colours: string[];
  availability: Availability;
  popular?: boolean;
  arrival: string; // ISO date, drives "Newest Arrivals"
  /** Primary (card) photo and the full gallery — image URLs from the CMS */
  image?: string;
  images?: string[];
  /** Colour option → the gallery photo showing that colour */
  colourImages?: Record<string, string>;
  /**
   * Credit partners this model can be financed through. Omit for the full
   * FINANCING_PARTNERS list; Aveta is JCL & Chailease Berjaya only.
   */
  financingPartners?: string[];
  highlights: string[]; // 4 key bullets
  description: string[];
  featureBlocks: { title: string; body: string }[];
  specs: { label: string; value: string }[];
  /** Per-colour stock, when the CMS tracks quantities for this model */
  stock?: StockRow[];
}

/**
 * "Out of Stock" is never set by hand: the CMS derives it when a product
 * tracks stock and every row is at zero (an editor's Pre-Order stands).
 */
export type Availability = "In Stock" | "Pre-Order" | "Out of Stock";

/** One sellable variant's quantity, as entered in the CMS Inventory tab */
export interface StockRow {
  colour: string;
  size?: string;
  model?: string;
  branch?: string;
  quantity: number;
}

/** Free text in the CMS, e.g. "Helmet", "Raincoat" */
export type GearType = string;

/** Free text in the CMS, e.g. "Sport Rims", "Fork Lay" */
export type AccessoryType = string;

export interface CatalogueProduct {
  slug: string;
  name: string;
  brand: string;
  price: number;
  availability: Availability;
  arrival: string;
  highlights: string[];
  description: string[];
  specs: { label: string; value: string }[];
  /** Rider gear only — renders the size selection bar */
  sizes?: string[];
  /** Colour options shown on the detail page (R2 slides 21–22) */
  colours?: string[];
  /** Accessories only — every bike model this part fits (union of fitment) */
  compatibleModels?: string[];
  /** Primary (card) photo and the full gallery — image URLs from the CMS */
  image?: string;
  images?: string[];
  /** Colour option → the gallery photo showing that colour */
  colourImages?: Record<string, string>;
  /** Which share row variant to use */
  shareVariant: "full" | "compact";
  /** Per-variant stock, when the CMS tracks quantities for this product */
  stock?: StockRow[];
}

export interface GearItem extends CatalogueProduct {
  gearType: GearType;
  /**
   * Which sizes each colourway is made in, when they differ. The ARC Ritz
   * YF1 comes in Yellow & Red in L only and Blue & Red in XXL only, so
   * offering both sizes for either colour sells something that does not
   * exist (R6 slides 22-23). Absent when every colour comes in every size.
   */
  colourSizes?: { colour: string; sizes: string[] }[];
}

export interface AccessoryItem extends CatalogueProduct {
  accessoryType: AccessoryType;
  /**
   * Which bike models each colour is made for — rim colours are not
   * interchangeable across models (client sheet, e.g. Orange 3 Bintang is
   * Y125Z only). The detail page only offers valid colour/model pairs.
   */
  fitment?: { colour: string; models: string[] }[];
}

export interface PhoneModel {
  id: string;
  /** Marque — drives the Apple / Samsung category buttons (R4 slide 17) */
  make: "Apple" | "Samsung";
  name: string;
  /**
   * Storage tiers with the instalment band published for each, e.g.
   * { size: "512GB", monthly: "3++" } meaning the RM300s. The client
   * publishes bands rather than exact figures and no longer publishes
   * handset prices at all (R4).
   */
  storage: { size: string; monthly: string }[];
  /** Lineup render (white background, 1000×562) in public/ */
  image?: string;
}

export interface Branch {
  /** Fixed key from the CMS, e.g. "satok" */
  id: string;
  name: string;
  /** Free text in the CMS, e.g. "Sarawak" */
  region: string;
  address: string;
  mapUrl: string;
  /** What the embedded map searches for; the address when empty */
  mapQuery?: string;
  staff: { name: string; whatsapp: string }[];
}

export interface Faq {
  q: string;
  a: string[];
}

export interface Review {
  name: string;
  rating: number;
  text: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  updated?: string;
  /** Listing thumbnail (R2 slide 25) — a placeholder frame renders until set */
  image?: string;
  /** Lexical rich text from the CMS */
  content?: RichTextValue;
}

/** Serialized Lexical editor state, rendered with <RichText /> */
export type RichTextValue = SerializedEditorState;

export interface SiteSettings {
  whatsappMotor: string;
  whatsappPhone: string;
  email: string;
  hours: { days: string; time: string }[];
  /** One set per branch or region, in footer order */
  socials: SocialSet[];
  reviewsProfileUrl?: string;
  copyright: string;
}

export interface SocialSet {
  label: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
}

export interface Brand {
  name: string;
  logo?: string;
  href: "/motorcycles" | "/rider-gear" | "/accessories";
}

export interface FinancingPartner {
  name: string;
  logo?: string;
}

/**
 * Homepage sliding banner. `tone` describes the artwork, not the text:
 * "dark" artwork carries light type, "light" artwork carries dark type.
 * `focus` is the md+ object-position class that keeps the subject in frame.
 */
export interface HeroSlide {
  id: string;
  tag: string;
  headline: string;
  body: string;
  tone: "dark" | "light";
  desktop: string;
  mobile: string;
  focus: string;
  alt: string;
  ctas: { label: string; href: string; wa?: boolean }[];
}

export interface PhoneFinancing {
  name: string;
  logo?: string;
  tagline: string;
  points: { title: string; body: string; icon: string }[];
}

export interface SmartphonePageContent {
  notice: string;
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    ctaLabel: string;
    desktop?: string;
    mobile?: string;
  };
  collection: SectionHeadingContent & {
    /** Code of the branch picked in the CMS; empty for Satok */
    branchCode?: string;
    hours: string;
    phones: string;
    bring: string;
    ctaLabel: string;
    mapQuery: string;
  };
  finalCta: CtaBannerContent;
  financing: PhoneFinancing[];
  steps: { title: string; icon: string }[];
  why: { title: string; icon: string }[];
}

/** An uploaded image with what next/image needs to size it */
export interface CmsImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

/** A link from the CMS: a language-neutral site path ("/sell") or a full URL */
export interface NavLink {
  label: string;
  href: string;
}

export interface NavigationContent {
  header: {
    logo?: CmsImage;
    menu: (NavLink & { children: NavLink[] })[];
    searchPlaceholder: string;
  };
  footer: {
    logo?: CmsImage;
    blurb: string;
    showSocials: boolean;
    navigateTitle: string;
    navigateLinks: NavLink[];
    hoursTitle: string;
    resourcesTitle: string;
    resourcesLinks: NavLink[];
  };
}

export interface SectionHeadingContent {
  kicker: string;
  title: string;
  lead?: string;
}

export interface HomepageContent {
  categories: SectionHeadingContent & {
    seeMore: string;
    cards: { title: string; blurb: string; href: string; image?: string }[];
  };
  brandWall: SectionHeadingContent & {
    searchPlaceholder: string;
    /** Extra search results typed in the CMS, already in the page's language */
    keywords: { label: string; sub: string; href: string }[];
    /** Logo wall picked in the CMS; null for the default (every brand below order 100) */
    brands: Brand[] | null;
  };
  services: SectionHeadingContent & {
    whatsappLabel: string;
    items: {
      title: string;
      points: string[];
      image?: CmsImage;
      imageAlt: string;
      message: string;
      linkLabel: string;
      href: string;
    }[];
  };
  arrivals: SectionHeadingContent & {
    viewAll: string;
    bikesTitle: string;
    bikesHref: string;
    gearTitle: string;
    gearHref: string;
    /** Picked in the CMS, in order; empty for the newest arrivals */
    bikeSlugs: string[];
    gear: { collection: "rider-gear" | "accessories"; slug: string }[];
  };
  whyUs: SectionHeadingContent & { items: { title: string; body: string; icon: string }[] };
  howItWorks: SectionHeadingContent & {
    tabs: { label: string; steps: { title: string; body: string; icon: string }[] }[];
  };
  cta: {
    title: string;
    body: string;
    ctaLabel: string;
    message: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

export interface CtaBannerContent {
  title: string;
  body: string;
  ctaLabel: string;
}

export interface SellPageContent {
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    image?: CmsImage;
    imageAlt: string;
    sellLabel: string;
    tradeInLabel: string;
    sellMessage: string;
    tradeInMessage: string;
  };
  steps: { title: string; body: string }[];
  requirements: SectionHeadingContent & { items: { title: string; body: string; icon: string }[] };
  branches: SectionHeadingContent;
  finalCta: CtaBannerContent;
}

export interface AboutPageContent {
  eyebrow: string;
  title: string;
  intro: string[];
  image?: CmsImage;
  imageAlt: string;
}
