import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { isLoggedIn, publishedOrLoggedIn } from "../access";
import { productBase } from "./productBase";
import { inventoryTab, mediaTab } from "../fields";

export const Accessories: CollectionConfig = {
  slug: "accessories",
  labels: { singular: "Accessory", plural: "Accessories" },
  admin: {
    useAsTitle: "name",
    group: "Catalogue",
    defaultColumns: ["name", "brand", "accessoryType", "availability", "totalStock", "_status"],
  },
  defaultSort: "-arrival",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("accessories"),
  fields: productBase({
    typeField: {
      name: "accessoryType",
      label: "Accessory type",
      type: "text",
      required: true,
      admin: { description: "e.g. Sport Rims, Fork Lay. The Type filter matches this." },
    },
    extraDetails: [
      {
        name: "compatibleModels",
        label: "Compatible bike models",
        type: "text",
        hasMany: true,
        admin: { description: "Every bike model this part fits, across all colours." },
      },
      {
        name: "fitment",
        label: "Models per colour",
        type: "array",
        admin: {
          description:
            "Which bike models each colour is made for. The site only offers the colour and model pairs listed here.",
          initCollapsed: true,
        },
        fields: [
          {
            type: "row",
            fields: [
              { name: "colour", type: "text", required: true, admin: { width: "40%" } },
              { name: "models", type: "text", hasMany: true, required: true, admin: { width: "60%" } },
            ],
          },
        ],
      },
    ],
    tabs: [mediaTab, inventoryTab("colourModel")],
  }),
};
