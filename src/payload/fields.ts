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
