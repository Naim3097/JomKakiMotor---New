import type { Field, FieldHook, Tab } from "payload";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Fills the slug from another field when the editor leaves it blank. */
const slugFrom =
  (source: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === "string" && value.trim()) return slugify(value);
    const from = data?.[source];
    return typeof from === "string" ? slugify(from) : value;
  };

/**
 * The URL segment of a detail page. Changing it changes the page's address,
 * so the help text warns editors off it once a product is live.
 */
export const slugField = (source: string): Field => ({
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  index: true,
  admin: {
    position: "sidebar",
    description:
      "The page address, e.g. /motorcycles/yamaha-ez115. Left blank, it is made from the name. Changing it breaks old links.",
  },
  hooks: { beforeValidate: [slugFrom(source)] },
});

export const availabilityField: Field = {
  name: "availability",
  type: "select",
  required: true,
  defaultValue: "In Stock",
  options: ["In Stock", "Pre-Order"],
  admin: { position: "sidebar" },
};

export const arrivalField: Field = {
  name: "arrival",
  type: "date",
  required: true,
  admin: {
    position: "sidebar",
    description: "Drives the order of Newest Arrivals on the homepage.",
    date: { pickerAppearance: "dayOnly", displayFormat: "d MMM yyyy" },
  },
};

/** Line icons the site can draw — keys of LINE_ICONS in components/LineIcon. */
export const ICON_OPTIONS = [
  "wallet",
  "badgeCheck",
  "chat",
  "grid",
  "fileCheck",
  "shieldCheck",
  "gauge",
  "smartphone",
  "creditCard",
  "mapPin",
  "zap",
  "sliders",
  "fileText",
  "userCheck",
  "packageCheck",
  "store",
  "handshake",
  "banknote",
  "checkCircle",
];

export const iconField: Field = {
  name: "icon",
  type: "select",
  required: true,
  options: ICON_OPTIONS,
};

/**
 * Colour options. The name is the key every other part of the product refers
 * to (stock rows, sizes per colour, fitment), so it is the same in English
 * and Bahasa Malaysia; the photo is the gallery image the detail page jumps
 * to when the colour is picked.
 */
export const coloursField: Field = {
  name: "colours",
  type: "array",
  labels: { singular: "Colour", plural: "Colours" },
  admin: {
    description:
      "Each colour the product comes in. Stock, sizes and fitment refer to these names, so rename with care.",
    initCollapsed: true,
  },
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "50%" } },
        {
          name: "image",
          type: "upload",
          relationTo: "media",
          admin: { width: "50%", description: "Photo shown when this colour is picked." },
        },
      ],
    },
  ],
};

/** Card photo plus the full gallery on the detail page. */
export const mediaTab: Tab = {
  label: "Photos",
  fields: [
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Shown on listing cards and search results." },
    },
    {
      name: "gallery",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      admin: { description: "Every photo on the detail page, in order." },
    },
    coloursField,
  ],
};

export const highlightsField: Field = {
  name: "highlights",
  type: "text",
  hasMany: true,
  localized: true,
  admin: { description: "Short bullet points at the top of the detail page (4 work best)." },
};

export const descriptionField: Field = {
  name: "description",
  type: "textarea",
  localized: true,
  admin: { description: "Leave a blank line between paragraphs.", rows: 8 },
};

export const specsField: Field = {
  name: "specs",
  type: "array",
  localized: true,
  labels: { singular: "Spec", plural: "Specs" },
  admin: { initCollapsed: true },
  fields: [
    {
      type: "row",
      fields: [
        { name: "label", type: "text", required: true, admin: { width: "40%" } },
        { name: "value", type: "text", required: true, admin: { width: "60%" } },
      ],
    },
  ],
};

type StockVariant = "colour" | "colourSize" | "colourModel";

/**
 * Inventory: one row per sellable variant, matching how each product type is
 * already modelled — colour for motorcycles, colour × size for rider gear,
 * colour × bike model for accessories — optionally per branch.
 */
type StockRowData = { colour?: string; size?: string; model?: string; quantity?: number };

/**
 * Stock rows must name variants the product actually offers, or the site
 * could never match them to a buyer's picks.
 */
const validateStock =
  (variant: StockVariant) =>
  (rows: unknown, { data }: { data: Record<string, unknown> }): true | string => {
    if (!Array.isArray(rows) || !data?.trackStock) return true;
    const colours = ((data.colours as { name?: string }[] | undefined) ?? []).map((c) => c.name);
    const sizes = (data.sizes as string[] | undefined) ?? [];
    const models = (data.compatibleModels as string[] | undefined) ?? [];
    for (const [i, r] of (rows as StockRowData[]).entries()) {
      const n = `Stock row ${i + 1}`;
      if (colours.length && r.colour && !colours.includes(r.colour))
        return `${n}: "${r.colour}" is not one of this product's colours (${colours.join(", ")}).`;
      if (variant === "colourSize" && sizes.length && r.size && !sizes.includes(r.size))
        return `${n}: size "${r.size}" is not offered (${sizes.join(", ")}).`;
      if (variant === "colourModel" && models.length && r.model && !models.includes(r.model))
        return `${n}: "${r.model}" is not in Compatible bike models.`;
    }
    return true;
  };

/**
 * Sum of every stock row, kept as a real column so the product list can
 * show it and editors can filter for low stock (e.g. Total stock < 3).
 * Empty when the product does not track stock.
 */
export const totalStockField: Field = {
  name: "totalStock",
  type: "number",
  admin: {
    position: "sidebar",
    readOnly: true,
    description: "Worked out from the Inventory tab when you save.",
  },
  hooks: {
    beforeChange: [
      ({ siblingData }) =>
        siblingData?.trackStock
          ? ((siblingData.stock as StockRowData[] | undefined) ?? []).reduce(
              (sum, r) => sum + (Number(r.quantity) || 0),
              0
            )
          : null,
    ],
  },
};

export const inventoryTab = (variant: StockVariant): Tab => ({
  label: "Inventory",
  fields: [
    {
      name: "trackStock",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Track quantities for this product. When every row reaches zero the site shows it as out of stock.",
      },
    },
    {
      name: "stock",
      type: "array",
      labels: { singular: "Stock row", plural: "Stock" },
      validate: validateStock(variant) as never,
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.trackStock),
        initCollapsed: false,
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "colour",
              type: "text",
              required: true,
              admin: { width: "25%", description: "A colour name from the Photos tab." },
            },
            ...(variant === "colourSize"
              ? [{ name: "size", type: "text", required: true, admin: { width: "20%" } } as Field]
              : []),
            ...(variant === "colourModel"
              ? [
                  {
                    name: "model",
                    type: "text",
                    required: true,
                    admin: { width: "25%", description: "Bike model this unit fits." },
                  } as Field,
                ]
              : []),
            {
              name: "branch",
              type: "relationship",
              relationTo: "branches",
              admin: { width: "25%", description: "Optional." },
            },
            {
              name: "quantity",
              type: "number",
              required: true,
              defaultValue: 0,
              min: 0,
              admin: { width: "15%", step: 1 },
            },
          ],
        },
      ],
    },
  ],
});

/**
 * A link set by an editor: a page on this site ("/motorcycles") or a full
 * web address. Site paths follow the visitor's language on the public site.
 */
export const linkField = (name = "link", label = "Link"): Field => ({
  name,
  label,
  type: "text",
  admin: { description: "A page on this site, e.g. /motorcycles, or a full web address." },
});

/** A list of labelled links (footer columns, menu dropdowns). */
export const linkListField = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: "array",
  labels: { singular: "Link", plural: label },
  admin: { initCollapsed: true, description },
  fields: [
    {
      type: "row",
      fields: [
        { name: "label", type: "text", required: true, localized: true, admin: { width: "50%" } },
        { ...linkField(), required: true, admin: { width: "50%", description: "e.g. /motorcycles" } } as Field,
      ],
    },
  ],
});

/** Step icons the How It Works tabs can draw — keys of STEP_ICONS in components/HowItWorks. */
export const STEP_ICON_OPTIONS = [
  "form",
  "evaluate",
  "sign",
  "key",
  "calendar",
  "inspect",
  "offer",
  "paid",
  "bike",
  "documents",
  "showroom",
];

/** An image upload that falls back to the built-in artwork while empty. */
export const imageField = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: "upload",
  relationTo: "media",
  admin: {
    description: description ?? "Leave empty to keep the current picture.",
  },
});

/** Kicker, title and optional lead line above a section. */
export const headingFields = (opts: { lead?: boolean } = {}): Field[] => [
  {
    type: "row",
    fields: [
      {
        name: "kicker",
        label: "Small heading",
        type: "text",
        localized: true,
        admin: { width: "40%", description: "Orange line above the title." },
      },
      { name: "title", type: "text", localized: true, admin: { width: "60%" } },
    ],
  },
  ...(opts.lead ? [{ name: "lead", label: "Intro line", type: "textarea", localized: true } as Field] : []),
];

/** Orange closing banner: title, line of text and the WhatsApp button. */
export const ctaBannerFields = (opts: { message?: boolean } = {}): Field[] => [
  { name: "title", type: "text", localized: true },
  { name: "body", label: "Text", type: "textarea", localized: true },
  {
    type: "row",
    fields: [
      { name: "ctaLabel", label: "Button label", type: "text", localized: true, admin: { width: "50%" } },
      ...(opts.message
        ? [
            {
              name: "message",
              label: "Pre-filled WhatsApp message",
              type: "text",
              localized: true,
              admin: { width: "50%" },
            } as Field,
          ]
        : []),
    ],
  },
];
