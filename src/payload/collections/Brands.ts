import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const Brands: CollectionConfig = {
  slug: "brands",
  admin: {
    useAsTitle: "name",
    group: "Catalogue",
    defaultColumns: ["name", "catalogue", "order"],
    description: "Brands on the homepage brand wall and in the catalogue filters.",
  },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("brands"),
  fields: [
    { name: "name", type: "text", required: true, unique: true },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      admin: { description: "Official artwork only. Without one, the name is shown as text." },
    },
    {
      name: "catalogue",
      type: "select",
      required: true,
      defaultValue: "motorcycles",
      options: [
        { label: "Motorcycles", value: "motorcycles" },
        { label: "Rider Gear", value: "rider-gear" },
        { label: "Accessories", value: "accessories" },
      ],
      admin: { description: "Where the brand-wall tile links to." },
    },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
