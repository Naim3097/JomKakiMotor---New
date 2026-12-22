import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";

import { Accessories } from "./payload/collections/Accessories";
import { Branches } from "./payload/collections/Branches";
import { Brands } from "./payload/collections/Brands";
import { Faqs } from "./payload/collections/Faqs";
import { FinancingPartners } from "./payload/collections/FinancingPartners";
import { Media } from "./payload/collections/Media";
import { Motorcycles } from "./payload/collections/Motorcycles";
import { Phones } from "./payload/collections/Phones";
import { Posts } from "./payload/collections/Posts";
import { Reviews } from "./payload/collections/Reviews";
import { RiderGear } from "./payload/collections/RiderGear";
import { Users } from "./payload/collections/Users";
import { AboutPage } from "./payload/globals/AboutPage";
import { Homepage } from "./payload/globals/Homepage";
import { LegalPages } from "./payload/globals/LegalPages";
import { Navigation } from "./payload/globals/Navigation";
import { SellPage } from "./payload/globals/SellPage";
import { ShopPages } from "./payload/globals/ShopPages";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { SmartphonePage } from "./payload/globals/SmartphonePage";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

/**
 * Environment:
 *   DATABASE_URL           Postgres. Neon in production (set by the Vercel
 *                          Marketplace integration); local Postgres in dev.
 *   PAYLOAD_SECRET         Long random string that signs admin sessions.
 *   BLOB_READ_WRITE_TOKEN  Set by connecting a Vercel Blob store. Without it,
 *                          uploads are written to ./media instead.
 *   RESEND_API_KEY         Optional. Sends admin email (password resets) via
 *   EMAIL_FROM             Resend from EMAIL_FROM, an address on a domain
 *                          verified in Resend. Without it, emails are only
 *                          written to the server log.
 */
export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " — JomKaki Rider CMS" },
  },
  collections: [
    Motorcycles,
    RiderGear,
    Accessories,
    Phones,
    Brands,
    FinancingPartners,
    Posts,
    Faqs,
    Reviews,
    Media,
    Branches,
    Users,
  ],
  globals: [Homepage, ShopPages, SellPage, SmartphonePage, AboutPage, Navigation, SiteSettings, LegalPages],
  localization: {
    locales: [
      { code: "en", label: "English" },
      { code: "ms", label: "Bahasa Malaysia" },
    ],
    defaultLocale: "en",
    // A page with no BM translation yet falls back to English
    fallback: true,
  },
  editor: lexicalEditor(),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || "cms@jomkaki.com.my",
        defaultFromName: "JomKaki Rider CMS",
      })
    : undefined,
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || "" },
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Same database columns with or without Blob, so migrations made
      // locally (no token) apply cleanly to the client's Neon database.
      alwaysInsertFields: true,
      // Browser uploads straight to Blob — Vercel Functions cap request
      // bodies at 4.5 MB, smaller than many original product photos.
      clientUploads: true,
      collections: {
        // Serve files straight from the Blob CDN instead of through the app
        media: { disablePayloadAccessControl: true },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
});
