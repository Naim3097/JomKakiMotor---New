import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const Reviews: CollectionConfig = {
  slug: "reviews",
  admin: {
    useAsTitle: "name",
    group: "Content",
    defaultColumns: ["name", "rating", "order"],
    description: "Customer reviews on the homepage. Copy them from Google Business Profile.",
  },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("reviews"),
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "60%" } },
        {
          name: "rating",
          type: "number",
          required: true,
          min: 1,
          max: 5,
          defaultValue: 5,
          admin: { width: "40%", step: 1 },
        },
      ],
    },
    { name: "text", type: "textarea", required: true, localized: true },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
  ],
};
