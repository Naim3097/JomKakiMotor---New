import type { Field, GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isLoggedIn } from "../access";
import { imageField, linkField, linkListField } from "../fields";

/**
 * The menu along the top of every page and the footer along the bottom.
 * Opening hours, social accounts and the copyright line stay in Site
 * settings, where the rest of the contact details live.
 */
export const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Header & footer",
  admin: {
    group: "Settings",
    description: "The menu at the top of every page and the footer at the bottom.",
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: revalidateGlobal("navigation") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "header",
          label: "Header",
          fields: [
            imageField("logo", "Logo", "Leave empty to use the standard JomKaki Rider logo."),
            {
              name: "menu",
              type: "array",
              labels: { singular: "Menu item", plural: "Menu" },
              admin: {
                initCollapsed: true,
                description: "In order, left to right. Give an item links underneath to make it a dropdown.",
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, localized: true, admin: { width: "50%" } },
                    { ...linkField(), required: true, admin: { width: "50%", description: "e.g. /sell" } } as Field,
                  ],
                },
                linkListField("children", "Dropdown links"),
              ],
            },
            {
              name: "searchPlaceholder",
              label: "Search box hint",
              type: "text",
              localized: true,
              admin: { description: "Grey text inside the empty search box." },
            },
          ],
        },
        {
          name: "footer",
          label: "Footer",
          fields: [
            imageField("logo", "Logo", "Leave empty to use the standard JomKaki Rider logo."),
            {
              name: "blurb",
              label: "Text under the logo",
              type: "textarea",
              localized: true,
            },
            {
              name: "showSocials",
              label: "Show social accounts",
              type: "checkbox",
              defaultValue: true,
              admin: { description: "The accounts themselves are under Site settings → Social." },
            },
            { name: "navigateTitle", label: "Links column heading", type: "text", localized: true },
            linkListField("navigateLinks", "Links column", "Shown in two columns, split half and half."),
            {
              name: "hoursTitle",
              label: "Hours column heading",
              type: "text",
              localized: true,
              admin: { description: "The hours themselves are under Site settings → Contact." },
            },
            { name: "resourcesTitle", label: "Resources column heading", type: "text", localized: true },
            linkListField("resourcesLinks", "Resources column"),
          ],
        },
      ],
    },
  ],
};
