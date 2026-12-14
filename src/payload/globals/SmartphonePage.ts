import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import { iconField } from "../fields";

export const SmartphonePage: GlobalConfig = {
  slug: "smartphone-page",
  label: "Smartphone page",
  admin: { group: "Content" },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("smartphone-page") },
  fields: [
    {
      name: "financing",
      label: "Financing options",
      type: "array",
      admin: { initCollapsed: true },
      fields: [
        {
          type: "row",
          fields: [
            { name: "name", type: "text", required: true, admin: { width: "50%" } },
            {
              name: "logo",
              type: "upload",
              relationTo: "media",
              admin: { width: "50%", description: "Shown instead of the name when set." },
            },
          ],
        },
        { name: "tagline", type: "textarea", localized: true },
        {
          name: "points",
          type: "array",
          localized: true,
          fields: [
            { name: "title", type: "text", required: true },
            { name: "body", type: "textarea", required: true },
            iconField,
          ],
        },
      ],
    },
    {
      name: "steps",
      label: "How it works",
      type: "array",
      localized: true,
      fields: [{ name: "title", type: "text", required: true }, iconField],
    },
    {
      name: "why",
      label: "Why choose us",
      type: "array",
      localized: true,
      fields: [{ name: "title", type: "text", required: true }, iconField],
    },
  ],
};
