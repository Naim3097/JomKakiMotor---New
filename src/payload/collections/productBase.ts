import type { Field, Tab } from "payload";
import {
  arrivalField,
  availabilityField,
  descriptionField,
  highlightsField,
  slugField,
  specsField,
  totalStockField,
} from "../fields";

/**
 * Fields shared by Rider Gear and Accessories — the old CatalogueProduct
 * type. Each collection adds its own type select and variant rules.
 */
export const productBase = ({
  typeField,
  extraDetails,
  tabs,
}: {
  typeField: Field;
  extraDetails: Field[];
  tabs: Tab[];
}): Field[] => [
  slugField("name"),
  availabilityField,
  totalStockField,
  arrivalField,
  {
    name: "shareVariant",
    type: "select",
    defaultValue: "compact",
    options: ["full", "compact"],
    admin: { position: "sidebar", description: "Which share buttons the detail page shows." },
  },
  {
    type: "tabs",
    tabs: [
      {
        label: "Details",
        fields: [
          { name: "name", type: "text", required: true },
          {
            type: "row",
            fields: [
              {
                name: "brand",
                type: "relationship",
                relationTo: "brands",
                required: true,
                admin: { width: "34%" },
              },
              { ...typeField, admin: { ...(typeField as { admin?: object }).admin, width: "33%" } } as Field,
              {
                name: "price",
                type: "number",
                required: true,
                admin: { width: "33%", description: "RM" },
              },
            ],
          },
          ...extraDetails,
        ],
      },
      tabs[0],
      {
        label: "Content",
        fields: [highlightsField, descriptionField, specsField],
      },
      ...tabs.slice(1),
    ],
  },
];
