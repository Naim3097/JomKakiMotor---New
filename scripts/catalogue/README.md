> **Superseded.** Since the move to the CMS, products are added and edited
> in the admin at `/admin`, and the site no longer reads `src/data/`. This
> generator and its notes are kept for reference only: the correction maps
> and parser rules below explain how the original catalogue was cleaned up.
> Running it now would write files nothing uses.

# Catalogue import

Regenerates `src/data/{motorcycles,accessories,riderGear}.ts` and downloads
product photos into `public/products/` from the client's master sheet
"JomKaki Rider Product Compilation.xlsx". **Every named row is imported.**

Up to R4 the sheet listed the client's whole range and used fill colours to
say which rows were ready — yellow and cyan meant import, red meant
discontinued and had to be skipped. At R5 the client deleted the
discontinued rows outright and re-purposed yellow to mean "already uploaded",
asking for the rest to go up too, so presence in the sheet is now the only
signal and fill colours mean nothing to the generator. **To take a product
off the site, delete its row** — un-highlighting it does nothing.

No Python needed; Node only.

```bash
# 1. unzip the workbook (it is a zip of XML)
cp "JomKaki Rider Product Compilation.xlsx" /tmp/sheet.zip
powershell -Command "Expand-Archive /tmp/sheet.zip /tmp/sheet -Force"

# 2. parse every sheet (cell values + fill colours) to parsed.json
node scripts/catalogue/parse.js /tmp/sheet        # writes /tmp/parsed.json

# 3. generate data files + fetch images (FRESH=1 re-downloads everything)
node scripts/catalogue/gen.cjs /tmp/parsed.json "$(pwd)"
```

What the generator encodes from the sheet:

- **Motorcycles** — brand/model split, type, cc (from the first highlight or the
  Displacement spec), price, deposit (`No Deposit Required` → 0), monthly,
  year, colours, highlights, description (split into two paragraphs),
  numbered feature blocks, and the spec table. Aveta rows say "JCL &
  Chailease Berjaya Credit only" in their Highlights, so they get
  `financingPartners: ["JCL", "Chailease Berjaya"]`.
- **Accessories** — colour → bike-model `fitment` parsed from the colour cell
  (`• Orange (Y125Z) • Black (Y125Z, Y15ZR, NVX)`); `compatibleModels` is the
  union; `colourImages` maps each colour to its gallery photo.
- **Rider gear** — helmets, raincoats, spoilers and visors with sizes,
  colours and specs. Visors have no image column yet.

Drive folders are read by scraping the public folder page and downloading
each file via `uc?export=download`, **recursing into sub-folders** — bikes
keep their colour shots in a `Gallery` sub-folder beside the thumbnail.
The two layers never mix: with a sub-folder present, the top-level file is
the listing-card image (whatever it is named) and the sub-folder is the
product-page gallery; in a flat folder the thumbnail is marked by name and
the rest are the gallery.

`thumbNamed()` is what recognises that name — `Thumbnail`, `Thumbnail_v2`,
or the product name suffixed with ` T` / ` T_v2`. It has to accept loose
separators: on a first run the name comes from Drive (`… Sport Rim T_v2`),
but on a cached re-run it is rebuilt from the saved file name with dashes
turned back into spaces (`… sport rim t v2`). Matching only the Drive
spelling silently broke re-runs — the thumbnail went unrecognised, the card
fell back to the first file alphabetically, and the real thumbnail stayed in
the gallery as a duplicate (R5 slides 13-15). `public/products/manifest.json`
records each file's layer. On the product page,
`colourImages` maps each colour option to its photo so picking a colour on
the product page shows it. The generator prints any colour whose name
could not be matched to a photo name — take those back to the client.

## Corrections the sheet has not caught up with

Four maps at the top of `gen.cjs` hold fixes the client has confirmed in
writing but not yet made in the workbook, so a re-import cannot undo them.
Each is keyed by slug, and the entry should be deleted once the sheet is
corrected — otherwise the override will quietly outlive the problem and
ignore the corrected sheet:

- `IMAGE_FOLDER_OVERRIDE` — the Drive folder to use instead of column B.
  The Honda ADV160 row still carries the Honda Vario 160's folder id, which
  put Vario photos on the ADV160's card until the client sent the right
  folder (2026-11-10).
- `DROPPED_COLOURS` — colour options to leave out. The ARC Ritz Modern
  Series row lists seven colours but only six were photographed; the client
  confirmed the seventh is discontinued rather than awaiting a photo.
- `CELL_CORRECTIONS` — replaces a raw cell before anything is derived from
  it, so fields computed off it stay consistent (a bike's `arrival` follows
  its year, for instance). R6 used it to date the LC135 SE 2026 and to take
  "all colours" off the S5's compatibility chip.
- `TEXT_CORRECTIONS` — ordered [find, replace] pairs applied to every string
  a row produces: name, description, feature blocks and specs, but never an
  image path or slug. Longest first, since they run in order. R6 used it for
  a dozen wording fixes the client listed slide by slide.

A word on the parser itself. Two of its rules are easy to break and hard to
notice, because both fail by dropping or merging text rather than erroring:

- `paragraphs()` must not treat the dot in "1.5 inches" or "SRT 3.0" as a
  sentence end. It masks those dots before splitting and bails out rather
  than returning less text than it was given — the sentence matcher returns
  only what it matches, so an unmatched sentence used to vanish along with
  the one before it.
- `featureBlocks()` must accept a numbered feature whose title starts with a
  digit ("3. 18-Liter Utility Box"), or that feature is glued onto the end of
  the previous one's body.

`node scripts/catalogue/inspect.js <folderUrl>` walks a folder tree for a
quick look at what the client uploaded.

## Image weight

Every downloaded photo is passed through `optimise.js` (long edge capped at
1600 px, mozjpeg q82), and the site serves them via `next/image` as AVIF/WebP
sized to the slot, so a listing card costs ~9 KB rather than the 400 KB
original. To re-shrink assets added by hand:

```bash
node scripts/catalogue/optimise.js public/products public/images public/brand
```
