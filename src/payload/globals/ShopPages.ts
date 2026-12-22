import type { Field, GlobalConfig, Tab } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

/**
 * Intro text and filters of the three shop pages.
 *
 * A filter group reads one property of each product. "Matching" properties
 * (brand, type, size, …) compare an option's value with the product's;
 * "range" properties (price, deposit, year, cc) check whether the product's
 * number falls between an option's From and To.
 */
type Source = { value: string; label: string; range?: boolean };

export const SHOP_FILTER_SOURCES: Record<"motorcycles" | "riderGear" | "accessories", Source[]> = {
  motorcycles: [
    { value: "brand", label: "Brand" },
    { value: "type", label: "Type" },
    { value: "deposit", label: "Deposit (RM)", range: true },
    { value: "year", label: "Year", range: true },
    { value: "cc", label: "Engine size (cc)", range: true },
    { value: "availability", label: "Availability" },
  ],
  riderGear: [
    { value: "brand", label: "Brand" },
    { value: "type", label: "Gear type" },
    { value: "size", label: "Size" },
    { value: "price", label: "Price (RM)", range: true },
    { value: "availability", label: "Availability" },
  ],
  accessories: [
    { value: "brand", label: "Brand" },
    { value: "type", label: "Accessory type" },
    { value: "model", label: "Compatible bike model" },
    { value: "price", label: "Price (RM)", range: true },
    { value: "availability", label: "Availability" },
  ],
};

export const RANGE_SOURCES = new Set(
  Object.values(SHOP_FILTER_SOURCES).flatMap((list) => list.filter((s) => s.range).map((s) => s.value)),
);

/** The `source` of the filter group an option row sits in, from the row's path. */
function sourceAt(data: unknown, path: (string | number)[] | string | undefined): string | undefined {
  const parts = (Array.isArray(path) ? path.map(String) : String(path ?? "").split(".")).filter(Boolean);
  const i = parts.lastIndexOf("options");
  if (i < 0) return undefined;
  let node: unknown = data;
  for (const p of parts.slice(0, i)) node = (node as Record<string, unknown> | undefined)?.[p];
  return (node as { source?: string } | undefined)?.source;
}

const showFor =
  (range: boolean) =>
  (data: unknown, _sibling: unknown, ctx?: { path?: (string | number)[] | string }) => {
    const source = sourceAt(data, ctx?.path);
    // Unknown (e.g. a row still being added): show the field rather than hide it
    if (!source) return true;
    return RANGE_SOURCES.has(source) === range;
  };

const catalogueTab = (
  name: keyof typeof SHOP_FILTER_SOURCES,
  label: string,
  path: string,
): Tab => ({
  name,
  label,
  fields: [
    {
      name: "intro",
      label: "Intro text",
      type: "textarea",
      localized: true,
      admin: { description: `The line under the page title on ${path}.` },
    },
    {
      name: "filters",
      type: "array",
      labels: { singular: "Filter group", plural: "Filters" },
      admin: {
        initCollapsed: true,
        description:
          "The tick-box groups down the side of the page, in order. Options that match no product on sale are hidden.",
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              localized: true,
              admin: { width: "50%", description: "e.g. Brand" },
            },
            {
              name: "source",
              label: "Filters by",
              type: "select",
              required: true,
              options: SHOP_FILTER_SOURCES[name].map(({ value, label }) => ({ value, label })),
              admin: { width: "50%" },
            },
          ],
        },
        {
          name: "options",
          type: "array",
          labels: { singular: "Option", plural: "Options" },
          admin: {
            description:
              "Leave empty to list every value found on the products (handy for Brand). For Price, Deposit, Year and Engine size, each option is a From–To range; leave one end empty for “under” or “over”.",
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "label",
                  type: "text",
                  localized: true,
                  admin: { width: "40%", description: "What visitors see. Empty: the value itself." },
                },
                {
                  name: "value",
                  label: "Matches",
                  type: "text",
                  admin: {
                    width: "60%",
                    description: "Exactly as it is written on the products, e.g. Scooter or KYT.",
                    condition: showFor(false) as never,
                  },
                },
                {
                  name: "min",
                  label: "From",
                  type: "number",
                  admin: { width: "30%", condition: showFor(true) as never },
                },
                {
                  name: "max",
                  label: "To",
                  type: "number",
                  admin: { width: "30%", condition: showFor(true) as never },
                },
              ] as Field[],
            },
          ],
        },
      ],
    },
  ],
});

export const ShopPages: GlobalConfig = {
  slug: "shop-pages",
  label: "Shop pages",
  admin: {
    group: "Content",
    description: "Intro text and filters on the Motorcycles, Rider Gear and Accessories pages.",
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("shop-pages") },
  fields: [
    {
      type: "tabs",
      tabs: [
        catalogueTab("motorcycles", "Motorcycles", "/motorcycles"),
        catalogueTab("riderGear", "Rider Gear", "/rider-gear"),
        catalogueTab("accessories", "Accessories", "/accessories"),
      ],
    },
  ],
};
