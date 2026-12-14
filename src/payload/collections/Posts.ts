import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { isLoggedIn, publishedOrLoggedIn } from "../access";
import { slugField } from "../fields";

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "Blog post", plural: "Blog posts" },
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "date", "_status"] },
  defaultSort: "-date",
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: revalidateCollection("posts"),
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    slugField("title"),
    {
      name: "date",
      type: "date",
      required: true,
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" } },
    },
    {
      name: "updated",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayOnly" },
        description: "Set when the guide is meaningfully revised.",
      },
    },
    { name: "image", type: "upload", relationTo: "media" },
    {
      name: "excerpt",
      type: "textarea",
      required: true,
      localized: true,
      admin: { description: "One or two sentences for the blog list and Google." },
    },
    { name: "content", type: "richText", required: true, localized: true },
  ],
};
