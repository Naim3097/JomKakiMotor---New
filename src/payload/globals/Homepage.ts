import type { Field, GlobalConfig, Tab } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import {
  ctaBannerFields,
  headingFields,
  iconField,
  imageField,
  linkField,
  STEP_ICON_OPTIONS,
} from "../fields";

/** The homepage sections under the banner, top to bottom — one tab each. */
const SECTIONS: Tab[] = [
  {
    name: "categories",
    label: "Catalogue cards",
    description: "“Everything a Rider Needs”: the cards leading to each shop page.",
    fields: [
      ...headingFields(),
      { name: "seeMoreLabel", label: "Card link text", type: "text", localized: true },
      {
        name: "cards",
        type: "array",
        labels: { singular: "Card", plural: "Cards" },
        admin: { initCollapsed: true },
        fields: [
          {
            type: "row",
            fields: [
              { name: "title", type: "text", required: true, localized: true, admin: { width: "50%" } },
              { ...linkField(), required: true, admin: { width: "50%", description: "e.g. /rider-gear" } } as Field,
            ],
          },
          { name: "blurb", label: "Text", type: "textarea", localized: true },
          imageField("image", "Photo", "Leave empty to use the first product photo from that shop page."),
        ],
      },
    ],
  },
  {
    name: "brandWall",
    label: "Brands & search",
    description: "“More Than 10 Brands in Our Catalogue”: the search bar and the logo wall.",
    fields: [
      ...headingFields(),
      { name: "searchPlaceholder", label: "Search box hint", type: "text", localized: true },
      {
        name: "keywords",
        label: "Extra search words",
        type: "array",
        labels: { singular: "Search word", plural: "Extra search words" },
        admin: {
          initCollapsed: true,
          description:
            "Products are always searchable by name and brand. Add words here that should also bring up a result, e.g. “helmet” → /rider-gear.",
        },
        fields: [
          {
            type: "row",
            fields: [
              {
                name: "keyword",
                label: "Shown as",
                type: "text",
                required: true,
                localized: true,
                admin: { width: "34%", description: "The result's title; typing any part of it finds it." },
              },
              {
                name: "description",
                label: "Line underneath",
                type: "text",
                localized: true,
                admin: { width: "33%" },
              },
              { ...linkField(), required: true, admin: { width: "33%", description: "e.g. /rider-gear" } } as Field,
            ],
          },
        ],
      },
      {
        name: "logos",
        label: "Logo wall",
        type: "relationship",
        relationTo: "brands",
        hasMany: true,
        admin: {
          description:
            "The brands shown, in order (drag to reorder). Logos are uploaded on each brand under Catalogue → Brands. Leave empty to show every brand ordered below 100. Multiples of 5 fill the grid evenly.",
        },
      },
    ],
  },
  {
    name: "services",
    label: "Services",
    description: "“We Also Provide These Services”.",
    fields: [
      ...headingFields(),
      { name: "whatsappLabel", label: "WhatsApp link text", type: "text", localized: true },
      {
        name: "items",
        label: "Services",
        type: "array",
        labels: { singular: "Service", plural: "Services" },
        admin: { initCollapsed: true },
        fields: [
          { name: "title", type: "text", required: true, localized: true },
          {
            name: "points",
            label: "Ticked points",
            type: "text",
            hasMany: true,
            localized: true,
          },
          {
            type: "row",
            fields: [
              imageField("image", "Photo"),
              {
                name: "imageAlt",
                label: "Photo description",
                type: "text",
                localized: true,
                admin: { description: "For screen readers and Google." },
              },
            ],
          },
          {
            name: "message",
            label: "Pre-filled WhatsApp message",
            type: "textarea",
            localized: true,
          },
          {
            type: "row",
            fields: [
              { name: "linkLabel", label: "Second link text", type: "text", localized: true, admin: { width: "50%" } },
              { ...linkField(), admin: { width: "50%", description: "e.g. /sell" } } as Field,
            ],
          },
        ],
      },
    ],
  },
  {
    name: "arrivals",
    label: "Newest arrivals",
    description: "“Newest Arrivals”: the two rows of products.",
    fields: [
      ...headingFields({ lead: true }),
      { name: "viewAllLabel", label: "“View all” text", type: "text", localized: true },
      {
        type: "row",
        fields: [
          { name: "bikesTitle", label: "Motorcycle row heading", type: "text", localized: true, admin: { width: "50%" } },
          { ...linkField("bikesLink", "Motorcycle row “View all” link"), admin: { width: "50%" } } as Field,
        ],
      },
      {
        name: "bikes",
        label: "Motorcycles shown",
        type: "relationship",
        relationTo: "motorcycles",
        hasMany: true,
        maxRows: 8,
        admin: {
          description: "Pick and order the bikes (4 fill a row). Leave empty to show the 4 most recently arrived.",
        },
      },
      {
        type: "row",
        fields: [
          { name: "gearTitle", label: "Gear row heading", type: "text", localized: true, admin: { width: "50%" } },
          { ...linkField("gearLink", "Gear row “View all” link"), admin: { width: "50%" } } as Field,
        ],
      },
      {
        name: "gear",
        label: "Gear & accessories shown",
        type: "relationship",
        relationTo: ["rider-gear", "accessories"],
        hasMany: true,
        maxRows: 8,
        admin: {
          description:
            "Pick and order helmets, gear and accessories (4 fill a row). Leave empty to show the 4 most recently arrived.",
        },
      },
    ],
  },
  {
    name: "whyUs",
    label: "Why choose us",
    fields: [
      ...headingFields(),
      {
        name: "items",
        label: "Reasons",
        type: "array",
        labels: { singular: "Reason", plural: "Reasons" },
        admin: { initCollapsed: true },
        fields: [
          {
            type: "row",
            fields: [
              { name: "title", type: "text", required: true, localized: true, admin: { width: "60%" } },
              { ...iconField, admin: { width: "40%" } } as Field,
            ],
          },
          {
            name: "body",
            label: "Text",
            type: "textarea",
            localized: true,
            admin: { description: "Put *asterisks* around words to set them in italics." },
          },
        ],
      },
    ],
  },
  {
    name: "howItWorks",
    label: "How it works",
    fields: [
      ...headingFields({ lead: true }),
      {
        name: "tabs",
        type: "array",
        labels: { singular: "Tab", plural: "Tabs" },
        admin: { initCollapsed: true, description: "e.g. Buy, Sell, Trade In." },
        fields: [
          { name: "label", type: "text", required: true, localized: true },
          {
            name: "steps",
            type: "array",
            labels: { singular: "Step", plural: "Steps" },
            fields: [
              {
                type: "row",
                fields: [
                  { name: "title", type: "text", required: true, localized: true, admin: { width: "60%" } },
                  {
                    name: "icon",
                    type: "select",
                    required: true,
                    options: STEP_ICON_OPTIONS,
                    admin: { width: "40%" },
                  },
                ],
              },
              { name: "body", label: "Text", type: "textarea", localized: true },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "cta",
    label: "Closing banner",
    description: "“Ready for Your Next Bike?”: the orange banner at the bottom.",
    fields: [
      ...ctaBannerFields({ message: true }),
      {
        type: "row",
        fields: [
          { name: "secondaryLabel", label: "Second button label", type: "text", localized: true, admin: { width: "50%" } },
          { ...linkField("secondaryLink", "Second button link"), admin: { width: "50%" } } as Field,
        ],
      },
    ],
  },
];

export const Homepage: GlobalConfig = {
  slug: "homepage",
  admin: { group: "Content" },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("homepage") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Sliding banner",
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
        },
        ...SECTIONS,
      ],
    },
  ],
};
