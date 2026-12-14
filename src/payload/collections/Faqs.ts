import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

export const FAQ_GROUPS = [
  { label: "Shop & product pages", value: "shop" },
  { label: "FAQ page — Buying", value: "buying" },
  { label: "FAQ page — Selling", value: "selling" },
  { label: "Sell page", value: "sell-page" },
  { label: "Smartphone page", value: "phone" },
  { label: "Road Tax page", value: "road-tax" },
];

export const Faqs: CollectionConfig = {
  slug: "faqs",
  labels: { singular: "FAQ", plural: "FAQs" },
  admin: { useAsTitle: "question", group: "Content", defaultColumns: ["question", "group", "order"] },
  defaultSort: "order",
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("faqs"),
  fields: [
    {
      name: "group",
      type: "select",
      required: true,
      options: FAQ_GROUPS,
      admin: { position: "sidebar", description: "Which page this question appears on." },
    },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
    { name: "question", type: "text", required: true, localized: true },
    {
      name: "answer",
      type: "textarea",
      required: true,
      localized: true,
      admin: { rows: 6, description: "Leave a blank line between paragraphs." },
    },
  ],
};
