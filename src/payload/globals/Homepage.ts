import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const Homepage: GlobalConfig = {
  slug: "homepage",
  admin: { group: "Content" },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("homepage") },
  fields: [
    {
      name: "heroSlides",
      label: "Sliding banner",
      type: "array",
      minRows: 1,
      labels: { singular: "Slide", plural: "Slides" },
      admin: { initCollapsed: true },
      fields: [
        { name: "tag", type: "text", localized: true, admin: { description: "Small line above the headline." } },
        { name: "headline", type: "text", required: true, localized: true },
        { name: "body", type: "textarea", localized: true },
        {
          type: "row",
          fields: [
            {
              name: "desktop",
              label: "Desktop artwork",
              type: "upload",
              relationTo: "media",
              required: true,
              admin: { width: "50%", description: "Wide, about 2.83:1." },
            },
            {
              name: "mobile",
              label: "Mobile artwork",
              type: "upload",
              relationTo: "media",
              required: true,
              admin: { width: "50%", description: "Tall crop for phones." },
            },
          ],
        },
        {
          type: "row",
          fields: [
            {
              name: "tone",
              type: "select",
              required: true,
              defaultValue: "dark",
              options: [
                { label: "Dark artwork (white text)", value: "dark" },
                { label: "Light artwork (dark text)", value: "light" },
              ],
              admin: { width: "50%" },
            },
            {
              name: "focus",
              label: "Keep in frame on tablets",
              type: "select",
              defaultValue: "md:object-center",
              options: [
                { label: "Left", value: "md:object-left" },
                { label: "Centre", value: "md:object-center" },
                { label: "Right of centre", value: "md:object-[65%_center]" },
                { label: "Right", value: "md:object-right" },
                { label: "Far right", value: "md:object-[92%_center]" },
              ],
              admin: {
                width: "50%",
                description: "Which part of the wide artwork stays visible when the screen is narrower.",
              },
            },
          ],
        },
        { name: "alt", label: "Artwork description", type: "text", localized: true },
        {
          name: "ctas",
          label: "Buttons",
          type: "array",
          maxRows: 2,
          fields: [
            { name: "label", type: "text", required: true, localized: true },
            {
              name: "kind",
              type: "select",
              required: true,
              defaultValue: "link",
              options: [
                { label: "Link to a page", value: "link" },
                { label: "Open WhatsApp", value: "whatsapp" },
              ],
            },
            {
              name: "href",
              label: "Page",
              type: "text",
              admin: {
                condition: (_, s) => s?.kind === "link",
                description: "e.g. /motorcycles",
              },
            },
            {
              name: "whatsappLine",
              label: "WhatsApp line",
              type: "select",
              defaultValue: "motor",
              options: [
                { label: "Motorcycles & general", value: "motor" },
                { label: "Smartphones", value: "phone" },
              ],
              admin: { condition: (_, s) => s?.kind === "whatsapp" },
            },
            {
              name: "message",
              label: "Pre-filled message",
              type: "text",
              localized: true,
              admin: { condition: (_, s) => s?.kind === "whatsapp" },
            },
          ],
        },
      ],
    },
  ],
};
