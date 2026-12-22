import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import { imageField } from "../fields";

export const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "About page",
  admin: { group: "Content", description: "The top of the About Us page (/about-us)." },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("about-page") },
  fields: [
    { name: "eyebrow", label: "Small heading", type: "text", localized: true },
    { name: "title", type: "text", localized: true },
    {
      name: "intro",
      label: "Text",
      type: "textarea",
      localized: true,
      admin: { rows: 8, description: "Leave a blank line between paragraphs." },
    },
    {
      type: "row",
      fields: [
        imageField("image", "Picture"),
        {
          name: "imageAlt",
          label: "Picture description",
          type: "text",
          localized: true,
          admin: { description: "For screen readers and Google." },
        },
      ],
    },
  ],
};
