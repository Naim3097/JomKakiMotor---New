import type { Field, GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import { ctaBannerFields, headingFields, iconField, imageField } from "../fields";

export const SellPage: GlobalConfig = {
  slug: "sell-page",
  label: "Sell page",
  admin: { group: "Content", description: "The Sell / Trade-In page (/sell)." },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("sell-page") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: "Top of page",
          fields: [
            { name: "eyebrow", label: "Small heading", type: "text", localized: true },
            { name: "title", type: "text", localized: true },
            { name: "lead", label: "Text", type: "textarea", localized: true },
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
            {
              type: "row",
              fields: [
                { name: "sellLabel", label: "Sell button label", type: "text", localized: true, admin: { width: "50%" } },
                { name: "tradeInLabel", label: "Trade-in button label", type: "text", localized: true, admin: { width: "50%" } },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "sellMessage",
                  label: "Sell — pre-filled WhatsApp message",
                  type: "textarea",
                  localized: true,
                  admin: { width: "50%", description: "Also used by the closing banner's button." },
                },
                {
                  name: "tradeInMessage",
                  label: "Trade-in — pre-filled WhatsApp message",
                  type: "textarea",
                  localized: true,
                  admin: { width: "50%" },
                },
              ],
            },
          ],
        },
        {
          label: "Steps",
          fields: [
            {
              name: "steps",
              type: "array",
              labels: { singular: "Step", plural: "Steps" },
              admin: { initCollapsed: true, description: "Numbered in order under the top of the page." },
              fields: [
                { name: "title", type: "text", required: true, localized: true },
                { name: "body", label: "Text", type: "textarea", localized: true },
              ],
            },
          ],
        },
        {
          name: "requirements",
          label: "Requirements",
          fields: [
            ...headingFields({ lead: true }),
            {
              name: "items",
              label: "Requirements",
              type: "array",
              labels: { singular: "Requirement", plural: "Requirements" },
              admin: { initCollapsed: true },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "title", type: "text", required: true, localized: true, admin: { width: "60%" } },
                    { ...iconField, admin: { width: "40%" } } as Field,
                  ],
                },
                { name: "body", label: "Text", type: "textarea", localized: true },
              ],
            },
          ],
        },
        {
          name: "branches",
          label: "Inspection centres",
          description:
            "The list and map show every branch under Settings → Branches. To add a branch, create it there; it appears here, on the map and on the Contact and About pages.",
          fields: headingFields({ lead: true }),
        },
        {
          name: "finalCta",
          label: "Closing banner",
          description: "The orange banner at the bottom. Its button sends the Sell message from the top of the page.",
          fields: ctaBannerFields(),
        },
      ],
    },
  ],
};
