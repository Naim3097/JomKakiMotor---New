import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import { ctaBannerFields, iconField, imageField } from "../fields";

export const SmartphonePage: GlobalConfig = {
  slug: "smartphone-page",
  label: "Smartphone page",
  admin: { group: "Content" },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("smartphone-page") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Top of page",
          fields: [
            {
              name: "notice",
              label: "Notice bar",
              type: "textarea",
              localized: true,
              admin: { description: "The grey strip above the banner." },
            },
            {
              name: "hero",
              label: "Banner",
              type: "group",
              fields: [
                { name: "eyebrow", label: "Small heading", type: "text", localized: true },
                { name: "title", type: "text", localized: true },
                { name: "lead", label: "Text", type: "textarea", localized: true },
                { name: "ctaLabel", label: "Button label", type: "text", localized: true },
                {
                  type: "row",
                  fields: [
                    imageField("desktop", "Desktop artwork", "Wide. Leave empty to keep the current artwork."),
                    imageField("mobile", "Mobile artwork", "Tall, handsets along the bottom. Leave empty to keep the current artwork."),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Why us, financing & steps",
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
        },
        {
          name: "collection",
          label: "Collection point",
          fields: [
            {
              type: "row",
              fields: [
                { name: "kicker", label: "Small heading", type: "text", localized: true, admin: { width: "40%" } },
                { name: "title", type: "text", localized: true, admin: { width: "60%" } },
              ],
            },
            { name: "lead", label: "Text", type: "textarea", localized: true },
            {
              name: "branch",
              type: "relationship",
              relationTo: "branches",
              admin: {
                description: "Its name, address and Google Maps link are shown. Leave empty for the Satok branch.",
              },
            },
            { name: "hours", label: "Opening hours line", type: "text", localized: true },
            {
              name: "phones",
              label: "Phone numbers line",
              type: "text",
              localized: true,
              admin: { description: "The email address comes from Site settings." },
            },
            { name: "bring", label: "Note", type: "textarea", localized: true },
            { name: "ctaLabel", label: "Button label", type: "text", localized: true },
            {
              name: "mapQuery",
              label: "Map search",
              type: "text",
              admin: { description: "What the embedded map looks up, e.g. JomKaki Motor Satok Kuching." },
            },
          ],
        },
        {
          name: "finalCta",
          label: "Closing banner",
          description: "The orange banner at the bottom of the page.",
          fields: ctaBannerFields(),
        },
      ],
    },
  ],
};
