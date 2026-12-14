import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const FinancingPartners: CollectionConfig = {
  slug: "financing-partners",
  labels: { singular: "Financing partner", plural: "Financing partners" },
  admin: { useAsTitle: "name", group: "Catalogue", defaultColumns: ["name", "order"] },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("financing-partners"),
  fields: [
    { name: "name", type: "text", required: true, unique: true },
    { name: "logo", type: "upload", relationTo: "media" },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
