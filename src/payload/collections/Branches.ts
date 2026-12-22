import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const Branches: CollectionConfig = {
  slug: "branches",
  admin: { useAsTitle: "name", group: "Settings", defaultColumns: ["name", "region", "order"] },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("branches"),
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "50%" } },
        {
          name: "region",
          type: "text",
          required: true,
          admin: { width: "50%", description: "e.g. Sarawak or KL & Selangor. Shown on the Contact page." },
        },
      ],
    },
    {
      name: "code",
      type: "text",
      required: true,
      unique: true,
      admin: {
        position: "sidebar",
        description: "Short fixed key, e.g. satok. The Smartphone page uses it to find its collection branch.",
      },
    },
    { name: "address", type: "textarea", required: true },
    {
      name: "mapUrl",
      label: "Google Maps link",
      type: "text",
      required: true,
      admin: { description: "Where “View on Google Maps” goes, e.g. a maps.app.goo.gl link." },
    },
    {
      name: "mapQuery",
      label: "Map search",
      type: "text",
      admin: {
        description:
          "What the embedded map looks up to place the pin, e.g. the Google listing name “JomKaki Rider - Penang”. Leave empty to use the address.",
      },
    },
    {
      name: "staff",
      type: "array",
      labels: { singular: "Salesperson", plural: "Sales team" },
      fields: [
        {
          type: "row",
          fields: [
            { name: "name", type: "text", required: true, admin: { width: "50%" } },
            {
              name: "whatsapp",
              type: "text",
              required: true,
              admin: { width: "50%", description: "Country code, no + or spaces: 60109726558" },
              validate: (v: unknown) =>
                typeof v === "string" && /^60\d{8,10}$/.test(v)
                  ? true
                  : "Use the format 60XXXXXXXXX — digits only, starting with 60.",
            },
          ],
        },
      ],
    },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
