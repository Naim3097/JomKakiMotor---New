import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { isLoggedIn, isLoggedInField, publishedOrLoggedIn } from "../access";
import {
  arrivalField,
  availabilityField,
  descriptionField,
  highlightsField,
  inventoryTab,
  totalStockField,
  mediaTab,
  slugField,
  specsField,
} from "../fields";

export const Motorcycles: CollectionConfig = {
  slug: "motorcycles",
  admin: {
    useAsTitle: "model",
    group: "Catalogue",
    defaultColumns: ["model", "brand", "type", "availability", "totalStock", "_status"],
    listSearchableFields: ["model", "slug"],
  },
  defaultSort: "-arrival",
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: revalidateCollection("motorcycles"),
  fields: [
    slugField("model"),
    availabilityField,
    totalStockField,
    arrivalField,
    {
      name: "popular",
      type: "checkbox",
      admin: { position: "sidebar", description: "Show in Popular Models." },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Details",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "brand",
                  type: "relationship",
                  relationTo: "brands",
                  required: true,
                  admin: { width: "50%" },
                },
                { name: "model", type: "text", required: true, admin: { width: "50%" } },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "type",
                  type: "text",
                  required: true,
                  admin: {
                    width: "34%",
                    description: "e.g. Underbone, Scooter, Sport. The Type filter matches this word.",
                  },
                },
                { name: "cc", type: "number", required: true, admin: { width: "33%" } },
                { name: "year", type: "number", required: true, admin: { width: "33%" } },
              ],
            },
            {
              type: "row",
              fields: [
                {
                  name: "deposit",
                  type: "number",
                  defaultValue: 0,
                  admin: { width: "34%", description: "RM. 0 shows as no deposit." },
                },
                {
                  name: "monthly",
                  type: "text",
                  required: true,
                  admin: {
                    width: "33%",
                    description: 'Instalment band, e.g. "3++" for the RM300s.',
                  },
                },
                {
                  name: "price",
                  type: "number",
                  // Keeps it out of the public REST and GraphQL APIs
                  access: { read: isLoggedInField },
                  admin: {
                    width: "33%",
                    description: "Internal only — never shown on the site. Used for sorting.",
                  },
                },
              ],
            },
            {
              name: "financingPartners",
              type: "relationship",
              relationTo: "financing-partners",
              hasMany: true,
              admin: { description: "Leave empty to offer every financing partner." },
            },
          ],
        },
        mediaTab,
        {
          label: "Content",
          fields: [
            highlightsField,
            descriptionField,
            {
              name: "featureBlocks",
              type: "array",
              localized: true,
              labels: { singular: "Feature", plural: "Features" },
              admin: { initCollapsed: true },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "body", type: "textarea", required: true },
              ],
            },
            specsField,
          ],
        },
        inventoryTab("colour"),
      ],
    },
  ],
};
