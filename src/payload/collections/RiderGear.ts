import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { isLoggedIn, publishedOrLoggedIn } from "../access";
import { productBase } from "./productBase";
import { inventoryTab, mediaTab } from "../fields";

export const RiderGear: CollectionConfig = {
  slug: "rider-gear",
  labels: { singular: "Rider gear item", plural: "Rider Gear" },
  admin: {
    useAsTitle: "name",
    group: "Catalogue",
    defaultColumns: ["name", "brand", "gearType", "availability", "totalStock", "_status"],
  },
  defaultSort: "-arrival",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("rider-gear"),
  fields: productBase({
    typeField: {
      name: "gearType",
      label: "Gear type",
      type: "text",
      required: true,
      admin: { description: "e.g. Helmet, Helmet Visor, Raincoat. The Type filter matches this." },
    },
    extraDetails: [
      {
        name: "sizes",
        type: "text",
        hasMany: true,
        admin: { description: "Every size offered, e.g. M, L, XL." },
      },
      {
        name: "colourSizes",
        label: "Sizes per colour",
        type: "array",
        admin: {
          description:
            "Only when colours come in different sizes (e.g. Yellow in L only). Leave empty when every colour comes in every size.",
          initCollapsed: true,
        },
        fields: [
          {
            type: "row",
            fields: [
              { name: "colour", type: "text", required: true, admin: { width: "40%" } },
              { name: "sizes", type: "text", hasMany: true, required: true, admin: { width: "60%" } },
            ],
          },
        ],
      },
    ],
    tabs: [mediaTab, inventoryTab("colourSize")],
  }),
};
