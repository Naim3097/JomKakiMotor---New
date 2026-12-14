import type { CollectionConfig } from "payload";
import { revalidateCollection } from "../revalidate";
import { anyone, isLoggedIn } from "../access";

/**
 * Every image on the site. With BLOB_READ_WRITE_TOKEN set the files go to
 * Vercel Blob; without it (local development) they are written to /media.
 * No resized copies are made here — next/image resizes on request.
 */
export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Content", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  folders: true,
  upload: {
    mimeTypes: ["image/*"],
    focalPoint: true,
    staticDir: "media",
  },
  hooks: revalidateCollection("media"),
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
      localized: true,
      admin: { description: "Describe the picture for screen readers and Google." },
    },
  ],
};
