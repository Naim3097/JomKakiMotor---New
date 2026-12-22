import type { Field, GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

const waNumber = (name: string, label: string, description: string): Field => ({
  name,
  label,
  type: "text",
  required: true,
  admin: { width: "50%", description },
  validate: (v: unknown) =>
    typeof v === "string" && /^60\d{8,10}$/.test(v)
      ? true
      : "Use the format 60XXXXXXXXX — digits only, starting with 60.",
});

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings",
  admin: { group: "Settings" },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("site-settings") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Contact",
          fields: [
            {
              type: "row",
              fields: [
                waNumber(
                  "whatsappMotor",
                  "WhatsApp — motorcycles & general",
                  "Used by every motorcycle, gear and accessory enquiry button.",
                ),
                waNumber(
                  "whatsappPhone",
                  "WhatsApp — smartphones",
                  "Used by the Smartphone page.",
                ),
              ],
            },
            { name: "email", type: "email", required: true },
            {
              name: "hours",
              label: "Opening hours",
              type: "array",
              localized: true,
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "days", type: "text", required: true, admin: { width: "50%" } },
                    { name: "time", type: "text", required: true, admin: { width: "50%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Social",
          fields: [
            {
              name: "socials",
              label: "Branch accounts",
              type: "array",
              labels: { singular: "Branch account", plural: "Branch accounts" },
              admin: {
                initCollapsed: true,
                description:
                  "One row per branch or region with its own pages. Each shows in the footer, in this order.",
              },
              fields: [
                {
                  name: "label",
                  label: "Account name",
                  type: "text",
                  required: true,
                  admin: {
                    description:
                      "e.g. JomKaki Rider Sarawak. The footer shows it without “JomKaki Rider”.",
                  },
                },
                {
                  type: "row",
                  fields: [
                    { name: "facebook", type: "text", admin: { width: "33%" } },
                    { name: "instagram", type: "text", admin: { width: "33%" } },
                    { name: "tiktok", label: "TikTok", type: "text", admin: { width: "34%" } },
                  ],
                },
              ],
            },
            {
              name: "reviewsProfileUrl",
              label: "Google reviews link",
              type: "text",
              admin: { description: "Where “See all reviews” goes." },
            },
          ],
        },
        {
          label: "Legal",
          fields: [
            {
              name: "copyright",
              type: "text",
              required: true,
              localized: true,
              admin: { description: "Footer line. Company name and registration number." },
            },
          ],
        },
      ],
    },
  ],
};
