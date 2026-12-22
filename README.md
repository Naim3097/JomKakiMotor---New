# JomKaki Rider — Website and CMS

Catalogue site for K Trading Sdn. Bhd.'s motorcycle dealership. There is no
checkout: every product leads to a WhatsApp enquiry. All content (products,
stock, images, banners, branches, FAQs, blog, legal pages, contact details)
is edited in the CMS at **`/admin`**.

| | |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, Tailwind CSS v4) |
| CMS | Payload 3, running inside the same Next.js app |
| Database | Postgres — **Neon** in production |
| Images | **Vercel Blob** in production, `./media` locally |
| Email (optional) | Resend, for CMS password resets |

---

## Handover: deploying to a new Vercel account

You need a GitHub account with this repository and a Vercel account.

1. **Import the repository.** In Vercel: *Add New → Project*, pick this
   repository. Vercel detects Next.js; leave the build settings as they are
   (it runs the `vercel-build` script, which migrates the database and then
   builds). **Don't deploy yet** — cancel or let the first build fail.
2. **Add the database.** In the project: *Storage → Create Database → Neon*
   (Vercel Marketplace). Connect it to the project for all environments.
   This sets `DATABASE_URL`.
3. **Add image storage.** *Storage → Create → Blob*, choose **Public**
   access, and connect it to the project. Then check *Settings →
   Environment Variables* for `BLOB_READ_WRITE_TOKEN`. The CMS needs a
   public store with that token: private stores sign in a different way
   (short-lived OIDC credentials, `BLOB_STORE_ID`) that Payload's Blob
   adapter does not support. If the variable is missing, create a
   read-write token in the store's settings and add it as
   `BLOB_READ_WRITE_TOKEN` for all environments.
4. **Add the CMS secret.** *Settings → Environment Variables*, add
   `PAYLOAD_SECRET` with a long random value (for example the output of
   `openssl rand -hex 32`). Keep it private; changing it signs everyone out.
5. **Deploy.** *Deployments → Redeploy*. The build creates every database
   table from `src/migrations/`.
6. **Import the original content** (once, from a computer with this
   repository and Node.js 22.23.5 or newer):

   ```bash
   npm install
   npx vercel link             # pick the project
   npx vercel env pull .env    # copies DATABASE_URL, BLOB_READ_WRITE_TOKEN, PAYLOAD_SECRET
   npm run seed
   ```

   This loads all 107 products, 952 images, branches, FAQs, blog posts,
   banners and settings (with Bahasa Malaysia drafts of the FAQs, banners,
   hours and smartphone page), and uploads the images to Blob. It refuses to run
   twice; `npm run seed -- reset` wipes content and images and starts over
   (user accounts are kept). Delete `.env` afterwards.
7. **Create the first admin.** Open `https://<your-domain>/admin`. The first
   account created there is the Admin; it can then add more users.
8. **Domain.** *Settings → Domains*, add `jomkaki.com.my` /
   `www.jomkaki.com.my`. If the final address is different, change
   `SITE_URL` in `src/lib/config.ts` (canonical links, sitemap, structured
   data).
9. **Email (optional).** To let users reset forgotten passwords, add
   `RESEND_API_KEY` and `EMAIL_FROM` (an address on a domain verified in
   Resend). Without them, reset emails are only written to the server log
   and an Admin has to set new passwords by hand.

After step 6, `scripts/seed-data/` (66 MB of original images and data files)
is no longer needed and can be deleted from the repository.

---

## Using the CMS

| Section | What's there |
|---|---|
| **Catalogue** | Motorcycles, Rider Gear, Accessories, Smartphones, Brands, Financing partners |
| **Content** | Homepage (sliding banner and every section below it), Shop pages (intro text and filters), Sell page, Smartphone page, About page, Blog posts, FAQs, Reviews, Media |
| **Settings** | Header & footer (menu, search hint, footer text and links), Site settings (WhatsApp numbers, email, hours, branch social accounts, copyright), Branches and sales staff, Legal pages |
| **Admin** | Users |

- **Roles.** *Admin* can do everything, including managing users and the
  legal pages. *Editor* can change content and stock.
- **Saving.** Changes appear on the live site on the next page load — no
  redeploy. Products and blog posts have *Save draft* and *Publish*; drafts
  are never shown to visitors.
- **Bahasa Malaysia.** The site is in English at the plain address
  (`/motorcycles`) and in Bahasa Malaysia under `/ms` (`/ms/motorcycles`);
  the BM/EN link in the header switches between them. In the CMS, use the
  locale switcher at the top of any document to edit its Bahasa Malaysia
  version. Anything not yet translated shows in English. FAQs, homepage
  banners, opening hours, copyright and the smartphone page come with Malay
  drafts to review; product descriptions, blog posts and legal notices are
  English only until translated.
- **Stock.** On a product's *Inventory* tab, tick *Track stock* and add one
  row per variant — colour (motorcycles), colour + size (rider gear) or
  colour + bike model (accessories) — optionally per branch. The site then
  shows "Only N left" / out of stock for the variant a buyer picks, and
  marks the product *Out of Stock* when every row is at zero (a product set
  to *Pre-Order* stays Pre-Order). The product list's *Total stock* column
  can be filtered, e.g. *less than 3*, to find low stock.
- **Images.** Upload in *Media* or straight from a product. Fill in the
  description (alt text) — it is read out by screen readers and used by
  Google.
- **Brands.** The *order* number sets the brand-wall and filter order.
  Brands at order 100 or above are hidden from the brand wall, unless the
  homepage's *Brands & search* tab picks the logos itself.
- **Page sections.** Each homepage section has its own tab under
  *Content → Homepage*; the Sell, Smartphone and About pages have their own
  entries. A text box left empty shows the original wording, and an empty
  picture keeps the original artwork, so clearing a field never leaves a
  gap on the page.
- **Shop filters.** *Content → Shop pages* sets each listing's intro text
  and its filter groups: rename a group, reorder, add or remove groups and
  options. A group filters by one property (brand, type, size, price…).
  Price, deposit, year and engine size options are From–To ranges; the rest
  match the word written on the products (a product's *Type* is free text,
  so a new type such as "Adventure" only needs typing on the product and
  adding as an option). An option no product matches is hidden. Leaving a
  group's options empty lists every value found on the products.
- **Branch social accounts.** *Site settings → Social* holds one row per
  branch or region; every row shows in the footer. New branches themselves
  go under *Settings → Branches* and appear in the Sell page list and map,
  the Contact page and the About page. The embedded map places each pin
  by the branch's *Map search* (e.g. its Google listing name, "JomKaki
  Rider - Penang"), or by its address when that is empty.

---

## Local development

Requires Node.js ≥ 22.23.5 and a Postgres database.

```bash
cp .env.example .env        # then fill in DATABASE_URL and PAYLOAD_SECRET
npm install
npm run dev                 # http://localhost:3000, admin at /admin
npm run seed                # first time: load the original content
```

Locally the database schema follows the code automatically. **Whenever a
collection or field changes**, create a migration before deploying, or
production will not have the new columns:

```bash
npm run payload -- migrate:create <short-name>
```

| Script | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run seed` | Import the original content (see above) |
| `npm run seed:ms` | Add the Malay drafts to a database imported without them (fills empty translations only) |
| `npm run generate:types` | Regenerate `src/payload-types.ts` after changing collections |
| `npm run generate:importmap` | Regenerate the admin import map after adding admin components |
| `npm run payload -- <command>` | Payload CLI (`migrate`, `migrate:create`, `migrate:status`, …) |

## Where things live

| Path | Purpose |
|---|---|
| `src/payload.config.ts` | CMS configuration: database, storage, locales, email |
| `src/payload/collections/`, `src/payload/globals/` | Content types and their admin forms |
| `src/payload/revalidate.ts` | Refreshes cached pages when content is saved |
| `src/migrations/` | Database migrations, applied on every Vercel build |
| `src/lib/cms.ts` | Every read the public site makes from the CMS |
| `src/lib/config.ts` | Site address and name (fixed in code) |
| `src/lib/pageDefaults.ts` | Original wording of the editable page sections, shown while a CMS field is empty |
| `src/lib/filters.ts` | Turns the Shop pages filter setup into the listing's tick boxes |
| `src/payload/fillPageContent.ts` | Fills empty page sections with the original wording (run by the `editable_pages` migration and `npm run seed`) |
| `src/i18n/` | Languages and the fixed page wording in English and Bahasa Malaysia (`messages/*.ts`) |
| `src/proxy.ts` | Serves English at the plain address and Malay under `/ms` |
| `src/app/(frontend)/[lang]/` | Public pages (one set, rendered per language) |
| `src/app/(payload)/` | The admin and its API (generated by Payload) |
| `src/components/` | Design system and page sections |
| `scripts/seed.ts`, `scripts/seed-data/` | One-off import of the original content |

## Business facts

- Copyright line, WhatsApp numbers and branches are edited in the CMS
  (Site settings, Branches).
- Removed by client instruction: login/register for customers, wishlist,
  newsletter, checkout, product review widgets, JomKaki Gadget page.

## Still open

- **Bahasa Malaysia review.** All Malay wording is a draft for the client
  to check: the CMS drafts (editable in the admin, including every page
  section listed above) and the remaining fixed text in
  `src/i18n/messages/*.ts` (buttons, labels, page titles; a developer
  edits these). Product descriptions,
  blog posts and legal notices still need translating in the CMS.
- **Reviews.** The ten design-time sample reviews were not imported. The
  homepage reviews section appears once real reviews are added under
  *Content → Reviews*.
- **Contact form.** Still opens the visitor's email app with a prefilled
  message; it does not send from the server.
