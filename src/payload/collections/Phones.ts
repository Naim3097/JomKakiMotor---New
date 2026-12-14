import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const Phones: CollectionConfig = {
  slug: "phones",
  labels: { singular: "Smartphone", plural: "Smartphones" },
  admin: { useAsTitle: "name", group: "Catalogue", defaultColumns: ["name", "make", "order"] },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("phones"),
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "50%" } },
        {
          name: "make",
          type: "select",
          required: true,
          options: ["Apple", "Samsung"],
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: { description: "Lineup render on a white background, about 1000×562." },
    },
    {
      name: "storage",
      type: "array",
      required: true,
      minRows: 1,
      labels: { singular: "Storage option", plural: "Storage options" },
      fields: [
        {
          type: "row",
          fields: [
            { name: "size", type: "text", required: true, admin: { width: "50%" } },
            {
              name: "monthly",
              type: "text",
              required: true,
              admin: { width: "50%", description: 'Instalment band, e.g. "2++".' },
            },
          ],
        },
      ],
    },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
