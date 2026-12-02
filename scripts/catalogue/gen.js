// Generates src/data/{motorcycles,accessories,riderGear}.ts from parsed.json
// and downloads product images into public/products/.
const fs = require("fs");
const path = require("path");
const { listFolder, download } = require("./drive");
const { optimiseFile } = require("./optimise");

const [, , parsedPath, repo] = process.argv;
const d = require(parsedPath);
const PUB = path.join(repo, "public", "products");

/* ---------- text helpers ---------- */
const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
/**
 * Every named row is imported.
 *
 * Up to R4 the sheet listed the client's whole range and used fill colours to
 * say which rows were ready, so the generator imported only the yellow and
 * cyan ones and had to skip the red (discontinued) rows. At R5 the client
 * deleted the discontinued rows outright and re-purposed yellow to mean
 * "already uploaded", asking for everything else to go up too — so presence
 * in the sheet is now the signal, and a colour means nothing here. If a
 * product must come off the site, it has to come out of the sheet.
 */
const isLive = (r) => Boolean(r.cells.A && clean(r.cells.A.v));
const slugify = (s) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/**
 * Is this file the listing-card thumbnail, by name?
 *
 * The client marks it either "Thumbnail"/"Thumbnail_v2" or by suffixing the
 * product name with " T" / " T_v2". The separator has to stay loose: on the
 * first run the name comes from Drive ("ENKEI 3 Bintang Sport Rim T_v2"), but
 * on a cached re-run it is rebuilt from the saved file name with every dash
 * turned back into a space ("enkei 3 bintang sport rim t v2"). Matching only
 * the Drive spelling meant a re-run failed to recognise the thumbnail, so it
 * fell through to the first file alphabetically and the real thumbnail was
 * left in the product-page gallery — the duplicate picture the client flagged
 * on the ENKEI 3 Bintang, ENKEI G500 and AEROX THAI pages (R5 slides 13-15).
 */
const thumbNamed = (f) => /thumb/i.test(f.base) || /\s+t(?:[\s_-]*v\d+)?$/i.test(f.base.trim());
const fixTypos = (s) =>
  s.replace(/\bIron Gret\b/g, "Iron Grey").replace(/\bBLue\b/g, "Blue").replace(/\bBlu\b/g, "Blue");

/** "• a • b" or "- a - b" → ["a","b"] */
function bullets(s) {
  s = clean(s);
  if (!s) return [];
  let parts = s.split(/\s*•\s*/).filter(Boolean);
  if (parts.length < 2 && /^-\s/.test(s)) parts = s.split(/(?:^|\s)-\s+/).filter(Boolean);
  return parts.map((p) => p.replace(/[.\s]+$/, "").trim()).filter(Boolean);
}

/**
 * One long paragraph → up to two, split at a sentence boundary.
 *
 * The dot in "1.5 inches" or "SRT 3.0" is not a sentence end, and `match`
 * returns only what it matches — so a sentence containing one failed to match
 * and was DROPPED whole, taking the real sentence before it with it. That is
 * why the Fork Lay read "…with the authentic PPR Racing CNC Fork Lay. 5
 * inches." and the Petronas SRT helmet opened mid-word at "0 edition is a
 * favorite…" (R6 slides 21, 35, 37, 39). Mask those dots while splitting,
 * keep any tail the matcher could not reach, and bail out rather than lose
 * text if the matches do not cover the string.
 */
function paragraphs(s) {
  s = clean(s);
  if (!s) return [];
  const DOT = "\u0001";
  const masked = s.replace(/(\d)\.(?=\d)/g, `$1${DOT}`);
  const sentences = masked.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [];
  if (!sentences.length || !masked.startsWith(sentences.join(""))) return [s];
  const tail = masked.slice(sentences.join("").length);
  if (tail.trim()) sentences.push(tail);
  if (sentences.length < 3) return [s];
  const unmask = (x) => x.split(DOT).join(".").trim();
  const cut = Math.ceil(sentences.length / 2);
  return [unmask(sentences.slice(0, cut).join("")), unmask(sentences.slice(cut).join(""))];
}

/**
 * "1. Title: body 2. Title: body Flexible Financing Available: body"
 *
 * The title after the number may itself start with a digit — "3. 18-Liter
 * Utility Box", "3. 6-Speed Transmission" — so requiring a capital letter
 * there silently glued those features onto the previous one's body (R6
 * slides 15, 17).
 */
function featureBlocks(s) {
  s = clean(s);
  const out = [];
  const segs = s.split(/(?=(?:^|\s)\d+\.\s+[A-Z0-9])|(?=\sFlexible Financing Available:)/).map((x) => x.trim()).filter(Boolean);
  for (let seg of segs) {
    seg = seg.replace(/^\d+\.\s+/, "");
    const i = seg.indexOf(":");
    if (i < 0) continue;
    out.push({ title: seg.slice(0, i).trim(), body: seg.slice(i + 1).trim() });
  }
  return out;
}

/** Split "Key: value Key2: value" using an ordered list of known labels. */
function specsByKeys(s, keys) {
  s = clean(s).replace(/•/g, " ");
  const hits = [];
  for (const k of keys) {
    const re = new RegExp(`(?:^|\\s)(${k.replace(/[/()]/g, "\\$&")})\\s*:\\s*`, "gi");
    for (const m of s.matchAll(re)) hits.push({ label: k, start: m.index + (m[0].startsWith(" ") ? 1 : 0), valueAt: m.index + m[0].length });
  }
  hits.sort((a, b) => a.start - b.start);
  const out = [];
  for (let i = 0; i < hits.length; i++) {
    const end = i + 1 < hits.length ? hits[i + 1].start : s.length;
    const value = s.slice(hits[i].valueAt, end).replace(/[,\s]+$/, "").trim();
    if (value) out.push({ label: hits[i].label, value });
  }
  return out;
}

/** "• Key: value • Key: value" → pairs; falls back to specsByKeys. */
function specsBullets(s, keys) {
  const parts = bullets(s);
  if (parts.length >= 2 && parts.every((p) => p.includes(":"))) {
    return parts.map((p) => {
      const i = p.indexOf(":");
      return { label: p.slice(0, i).trim(), value: p.slice(i + 1).replace(/[,\s]+$/, "").trim() };
    });
  }
  return specsByKeys(s, keys);
}

/**
 * Colours the client has withdrawn but not yet deleted from the sheet, so a
 * re-import does not put them back. Keyed by slug; clear an entry once the
 * sheet itself drops the colour.
 */
const DROPPED_COLOURS = {
  // The Ritz Modern row lists seven colours but only six were ever
  // photographed. The seventh turned out to be discontinued rather than
  // awaiting a photo, and the client asked for it to come off (2026-11-10).
  "arc-ritz-modern-series": ["Modern Silver"],
};
const keepsColour = (slug, colour) =>
  !(DROPPED_COLOURS[slug] || []).some((d) => d.toLowerCase() === colour.trim().toLowerCase());
const liveColours = (slug, colours) => colours.filter((c) => keepsColour(slug, c));

/** Colour/size lists arrive as "A • B", "A, B" or "A, B and C". */
const splitList = (s) =>
  clean(s)
    .split(/\s*•\s*|,\s*|\s+and\s+/i)
    .map((x) => x.trim())
    .filter(Boolean);

/**
 * R4: the client publishes the monthly instalment as a band ("3++" = in the
 * RM300s) rather than an exact figure, and no longer publishes motorcycle
 * selling prices at all. Accepts "3++", "RM3++" or a legacy exact figure.
 */
function monthlyBand(raw) {
  const v = clean(raw).replace(/^RM\s*/i, "");
  if (/^\d\+\+$/.test(v)) return v;
  const n = parseFloat(v);
  return Number.isFinite(n) ? `${Math.floor(n / 100)}++` : v;
}

/* ---------- images ---------- */
const imageManifest = {};

/**
 * Products whose sheet row points at the wrong Drive folder, mapped to the
 * folder the client sent instead. The override beats column B, so a re-import
 * keeps the right photos until the sheet is corrected — clear the entry once
 * it is, and nothing else keys off this list.
 */
const IMAGE_FOLDER_OVERRIDE = {
  // R5: the ADV160 row carries the Honda Vario 160's folder (same id), so the
  // import put Vario 160s on the ADV160's card and product page. The client
  // sent the real ADV160 folder on 2026-11-10; column B still has the Vario's.
  "honda-adv160": "https://drive.google.com/drive/folders/1aqohaqjR8r5GPSXhlKSNYccZPLi0nB-K",
};

/**
 * Raw sheet cells the client has corrected in writing but not in the
 * workbook. Keyed by slug, then by column letter; the value replaces the
 * cell before anything is derived from it, so fields computed off the cell
 * (a bike's `arrival` from its year, say) stay consistent.
 */
const CELL_CORRECTIONS = {
  // R6 slide 11: the row is dated 2025 though its own copy says "LC135 SE
  // 2026", which kept it out of the Latest Models (2026 - Present) filter.
  "yamaha-lc135-se": { C: "2026" },
  // R6 slide 24: "all colours" belongs in the spec table, not on the
  // compatibility chip.
  "ppr-cnc-alloy-s5-sport-rim": { E: "• Black (NVX) • Silver (NVX) • Purple (NVX)" },
};

/**
 * Wording the client has corrected in writing but not in the workbook,
 * keyed by slug: ordered [find, replace] pairs applied to every string the
 * row produces — name, description, feature blocks and specs alike, but
 * never to an image path. Longest first, since they run in order.
 * Clear an entry once the sheet carries the fix.
 */
const TEXT_CORRECTIONS = {
  // R6 slide 10 — the row's year is already 2026, only the copy lagged
  "yamaha-lc135-le": [["LC135 LE 2025", "LC135 LE 2026"]],
  // R6 slide 12
  "yamaha-y15zr-se": [["Yamaha Y15 SE", "Yamaha Y15ZR SE"]],
  // R6 slide 13 — "the" keeps the already-correct product name untouched
  "yamaha-ego-gear-pro-hybrid": [["the Ego Gear Pro Hybrid", "the Yamaha Ego Gear Pro Hybrid"]],
  // R6 slide 14
  "yamaha-xmax-250": [
    ["the Yamaha XMAX, a", "the Yamaha XMAX 250, a"],
    ["easily accommodates", "Easily accommodates"],
  ],
  // R6 slide 16
  "honda-adv160": [["the ADV 160 is easier", "the Honda ADV160 is easier"]],
  // R6 slide 16 named the plain ADV160; the RoadSync one page over carried
  // exactly the same spaced, marque-less name, so it gets the same fix.
  "honda-adv160-roadsync": [["the ADV 160 RoadSync is easier", "the Honda ADV160 RoadSync is easier"]],
  // R6 slide 18 — the engine is 183.3cc; only the model name keeps the 200
  "aveta-nova-200": [
    ["robust 200cc engine", "robust 183.3cc engine"],
    ["200cc Performance", "183.3cc Performance"],
  ],
  // R6 slide 19
  "aveta-nova-160": [["160cc chassis", "154cc chassis"]],
  // R6 slides 9 and 20 — one marque word, no space in the model, 175cc
  "qjmotor-ax-200s": [
    ["QJ Motor AX 200S", "QJMotor AX200S"],
    ["200cc class", "175cc class"],
    ["AX 200S", "AX200S"],
  ],
  // R6 slides 31-32 asked for "Lagenda" and "Limited Edition" in full, and
  // I also dropped the bracketed fitment on the grounds that the
  // compatibility chips already carried it. That was wrong: it left the two
  // rims sharing one name on the listing at different prices, and R7 slides
  // 2-3 asked for it back. Only the spelling and the missing word change.
  "enkei-legenda-limited-sport-rim-yamaha-y125z-yamaha-y15zr": [
    ["Legenda Limited Sport Rim", "Lagenda Limited Edition Sport Rim"],
  ],
  "enkei-legenda-limited-sport-rim-yamaha-nvx": [
    ["Legenda Limited Sport Rim", "Lagenda Limited Edition Sport Rim"],
  ],
};

/** Identifiers and paths are data, not copy — never rewrite one. */
const LITERAL_KEYS = new Set(["slug", "image", "images", "colourImages"]);

/** Apply a slug's TEXT_CORRECTIONS to every string in the built product. */
function correctText(slug, value, key) {
  const pairs = TEXT_CORRECTIONS[slug];
  if (!pairs) return value;
  const walk = (v, k) => {
    if (LITERAL_KEYS.has(k)) return v;
    if (typeof v === "string") return pairs.reduce((acc, [from, to]) => acc.split(from).join(to), v);
    if (Array.isArray(v)) return v.map((x) => walk(x, k));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, walk(vv, kk)]));
    return v;
  };
  return walk(value, key);
}

/** Which product claimed each Drive folder, so a shared one can be flagged */
const folderOwner = new Map();
const sharedFolders = [];

async function fetchImages(sheetUrl, category, slug) {
  const override = IMAGE_FOLDER_OVERRIDE[slug];
  if (override) console.log("   using the folder the client sent, not the sheet's link");
  const folderUrl = override || sheetUrl;
  // Two products on one folder almost always means a copy-paste slip in the
  // sheet, and it is invisible once the photos are downloaded under both
  // slugs — so say so at the end of the run. The override is resolved first,
  // so a pair the client has already untangled no longer shows up here.
  if (folderUrl) {
    const folderId = (folderUrl.match(/folders\/([A-Za-z0-9_-]+)/) || [, folderUrl])[1];
    if (folderOwner.has(folderId)) sharedFolders.push(`${folderOwner.get(folderId)} and ${slug} share one photo folder`);
    else folderOwner.set(folderId, slug);
  }
  if (!folderUrl) return { image: undefined, images: [] };
  const dir = path.join(PUB, category, slug);
  // Reuse an already-downloaded folder unless FRESH=1. The Drive listing is
  // still fetched (cheap) so each file keeps its layer: top level vs Gallery.
  const files = await listFolder(folderUrl);
  // Per-colour sub-folders ("Naga Mas/1.jpg") would collide once flattened, so
  // the sub-folder name is folded into the file name.
  const nameOf = (f) => {
    const raw = f.name.replace(/&amp;/g, "&").replace(/\.(jpe?g|png|webp)$/i, "");
    const sub = f.folder && !/^gallery$/i.test(f.folder) ? f.folder.split("/").pop() : "";
    return { base: sub ? `${sub} ${raw}` : raw, folder: f.folder };
  };
  const layerOf = (fname) => {
    const stem = fname.replace(/\.\w+$/, "");
    const hit = files.find((f) => slugify(nameOf(f).base) === stem);
    return hit ? hit.folder : "";
  };
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) {
    const cached = fs.readdirSync(dir).map((file) => ({
      file,
      base: file.replace(/\.\w+$/, "").replace(/-/g, " "),
      url: `/products/${category}/${slug}/${file}`,
      folder: layerOf(file),
    }));
    imageManifest[slug] = cached.map((s) => ({ file: s.file, layer: s.folder || "top" }));
    console.log(`   ${cached.length} image(s) (cached)`);
    return splitMedia(cached);
  }
  fs.mkdirSync(dir, { recursive: true });
  const saved = [];
  for (const f of files) {
    const rawName = f.name.replace(/&amp;/g, "&");
    const base = nameOf(f).base;
    const buf = await download(f.id);
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50;
    const isWebp = buf.slice(8, 12).toString() === "WEBP";
    if (!isJpg && !isPng && !isWebp) {
      console.warn(`   ! skipped ${rawName} (not an image, ${buf.length} bytes)`);
      continue;
    }
    const ext = isJpg ? "jpg" : isPng ? "png" : "webp";
    const fname = `${slugify(base)}.${ext}`;
    fs.writeFileSync(path.join(dir, fname), buf);
    await optimiseFile(path.join(dir, fname)); // cap at 1600px, mozjpeg — see optimise.js
    saved.push({ file: fname, base, url: `/products/${category}/${slug}/${fname}`, folder: f.folder });
  }
  imageManifest[slug] = saved.map((s) => ({ file: s.file, layer: s.folder || "top" }));
  console.log(`   ${saved.length} image(s)`);
  return splitMedia(saved);
}

/**
 * The client's folders carry two layers. When there is a sub-folder (bikes:
 * "Gallery"), the top-level file is the listing-card thumbnail whatever it
 * is called, and the sub-folder holds the product-page photos. Flat folders
 * (rims, helmets) mark the thumbnail by name instead. The two never mix —
 * the thumbnail only re-enters the gallery when it is the sole photo.
 */
function splitMedia(files) {
  const nested = files.some((f) => f.folder);
  const isThumb = nested ? (f) => !f.folder : thumbNamed;
  const thumb = files.find((f) => isThumb(f) && thumbNamed(f)) || files.find(isThumb) || files[0];
  const gallery = files.filter((f) => !isThumb(f));
  return {
    image: thumb?.url,
    images: (gallery.length ? gallery : thumb ? [thumb] : []).map((f) => f.url),
    saved: files,
  };
}

/** Map each colour option to a gallery image whose name starts with it. */
/** Words that describe a finish, not a hue — ignored when matching. */
const FINISH_WORDS = new Set(["matte", "matt", "gloss", "glossy", "metallic", "pearl", "piano", "ocean", "neon", "racing", "royal", "special", "edition", "sky", "classic", "cosmic", "stellar", "icon", "crystal", "premium", "electric", "deep", "light"]);

const unmatched = [];

/**
 * Map each colour option to a gallery photo. Photo names come from the
 * client and drift from the sheet — prefixes ("r63-black"), spelling
 * ("tricolour"), or a plain hue for a fancy name ("black" for "Piano
 * Black") — so matching is progressively looser, and a lone leftover
 * colour pairs with a lone leftover photo group. Anything still unmatched
 * is reported at the end for the client to reconcile.
 */
function colourImages(colours, saved, productName) {
  const out = {};
  const norm = (x) =>
    x.toLowerCase().replace(/\s*\([^)]*\)$/, "").replace(/colour/g, "color").replace(/grey/g, "gray")
      .replace(/[^a-z0-9]+/g, " ").replace(/\s*\d+$/, "")
      // The client shortens "blue" to "blu" in photo names (YZF-R25)
      .replace(/\bblu\b/g, "blue")
      .trim();
  const gallery = saved.filter((s) => !thumbNamed(s));
  // Photo groups: a per-colour sub-folder ("Naga Mas/1.jpg") names the colour
  // outright; otherwise the file name does ("matador red 1/2" → "matador red").
  const groups = new Map();
  for (const s of gallery) {
    const sub = s.folder && !/^gallery$/i.test(s.folder) ? s.folder.split("/").pop() : null;
    const g = norm(sub || s.base);
    if (!groups.has(g)) groups.set(g, s);
  }
  const taken = new Set();
  const claim = (c, g) => { out[c] = groups.get(g).url; taken.add(g); };
  const remaining = [];
  for (const c of colours) {
    const want = norm(c);
    const hues = want.split(" ").filter((w) => w && !FINISH_WORDS.has(w));
    const free = [...groups.keys()].filter((g) => !taken.has(g));
    const g =
      free.find((g) => g === want) ||
      free.find((g) => g.startsWith(want) || g.endsWith(want)) ||
      free.find((g) => g.split(" ").includes(want)) ||
      free.find((g) => hues.length && hues.every((h) => g.split(" ").includes(h))) ||
      free.find((g) => hues.length && g.split(" ").includes(hues[hues.length - 1]));
    if (g) claim(c, g); else remaining.push(c);
  }
  // One colour left and one photo group left → they belong together
  const freeGroups = [...groups.keys()].filter((g) => !taken.has(g));
  if (remaining.length === 1 && freeGroups.length === 1) claim(remaining[0], freeGroups[0]);

  // Last resort: the group key can be the wrong axis. The Fork Lay Drag keeps
  // its photos in sub-folders named for the bike they fit ("NVX", "Y15ZR"),
  // so the colour only ever appears inside the file name — look there before
  // giving up on a colour.
  const stillOut = [];
  for (const c of remaining.length === 1 && freeGroups.length === 1 ? [] : remaining) {
    const hues = norm(c).split(" ").filter((w) => w && !FINISH_WORDS.has(w));
    const hit = hues.length
      ? gallery.find((s) => !taken.has(norm(s.folder?.split("/").pop() || s.base))
          && hues.every((h) => norm(s.base).split(" ").includes(h)))
      : undefined;
    if (hit) {
      out[c] = hit.url;
      taken.add(norm(hit.folder?.split("/").pop() || hit.base));
    } else stillOut.push(c);
  }
  if (stillOut.length && gallery.length) unmatched.push(`${productName}: sheet says "${stillOut.join(", ")}" but photos are named "${[...groups.keys()].filter((g) => !taken.has(g)).join(", ") || "(numbered only)"}"`);
  return Object.keys(out).length ? out : undefined;
}

/* ---------- motorcycles ---------- */
const BRAND_PREFIX = [
  // The sheet writes it closed up, so the spaced prefix never matched and
  // the whole name fell through as the model — "QJMotor QJMotor AX 200S"
  // on the page, and no QJMotor in the brand filter (R6 slide 9).
  ["QJMotor", "QJMotor"], ["QJ Motor", "QJMotor"], ["WMoto", "WMOTO"], ["CFMoto", "CFMOTO"], ["Keeway", "Keeway"],
  ["SYM", "SYM"], ["Yamaha", "Yamaha"], ["Honda", "Honda"], ["Modenas", "Modenas"],
  ["Aveta", "Aveta"], ["Moda", "Moda"],
];
const AVETA_PARTNERS = ["JCL", "Chailease Berjaya"];
/** Sheet rows whose product name omits the marque (R4) */
const BRAND_FALLBACK = { "Y16ZR-R Pramac Racing Replica": "Yamaha" };
const BIKE_SPEC_KEYS = ["Engine", "Displacement", "Max Power", "Max Torque", "Transmission", "Fuel Capacity", "Brakes", "Weight", "Starting System"];

async function motorcycles() {
  const rows = d["✅ Motorcycle (ENG) "].filter((r) => r.n > 1 && isLive(r));
  const out = [];
  for (const r of rows) {
    const raw = (k) => clean(r.cells[k]?.v);
    const name = raw("A");
    const slug = slugify(name);
    const fixes = CELL_CORRECTIONS[slug] || {};
    const c = (k) => (k in fixes ? fixes[k] : raw(k));
    const [prefix, brand] = BRAND_PREFIX.find(([p]) => name.startsWith(p)) || [
      "",
      BRAND_FALLBACK[name] || name.split(" ")[0],
    ];
    // With a fallback marque the whole sheet name is the model
    const model = (BRAND_FALLBACK[name] ? name : name.slice(prefix.length)).trim();
    const year = parseInt(c("C"), 10);
    const deposit = /no deposit/i.test(c("F")) ? 0 : Math.round(parseFloat(c("F")));
    const highlights = bullets(c("H"));
    const specs = specsByKeys(c("L"), BIKE_SPEC_KEYS);
    const disp = specs.find((x) => x.label === "Displacement")?.value || "";
    const cc = parseFloat((c("H").match(/([\d.]+)\s*cc/i) || disp.match(/([\d.]+)/) || [])[1] || "0");
    console.log(`- ${name}`);
    const { image, images, saved } = await fetchImages(c("B"), "motorcycles", slug);
    const colours = liveColours(slug, splitList(fixTypos(c("I"))));
    out.push(correctText(slug, {
      slug, brand, model, type: c("D"), cc, price: Math.round(parseFloat(c("E"))), deposit,
      monthly: monthlyBand(c("G")), year,
      colours,
      availability: "In Stock",
      arrival: `${year}-01-01`,
      image, images, colourImages: colourImages(colours, saved || [], name),
      highlights,
      description: paragraphs(c("J")),
      featureBlocks: featureBlocks(c("K")),
      specs,
      ...(brand === "Aveta" ? { financingPartners: AVETA_PARTNERS } : {}),
    }));
  }
  return out;
}

/* ---------- accessories ---------- */
const MODEL_ALIAS = { Y125Z: "Yamaha Y125Z", Y15ZR: "Yamaha Y15ZR", NVX: "Yamaha NVX", LC135: "Yamaha LC135" };
const normModel = (m) => MODEL_ALIAS[m.replace(/^Yamaha\s+/i, "").trim()] || m.trim();

async function accessories() {
  const rows = d["✅ Accessories (ENG)"].filter((r) => r.n > 1 && isLive(r));
  const out = [];
  for (const r of rows) {
    const raw = (k) => clean(r.cells[k]?.v);
    const name = raw("A");
    const slug = slugify(name);
    const fixes = CELL_CORRECTIONS[slug] || {};
    const c = (k) => (k in fixes ? fixes[k] : raw(k));
    const brand = /^PPR/i.test(name) ? "PPR" : /^ENKEI/i.test(name) ? "ENKEI" : /^AEROX THAI/i.test(name) ? "AEROX THAI" : name.split(" ")[0];
    const accessoryType = /fork lay/i.test(name) ? "Fork Lay" : "Sport Rims";
    // "• Black (Y125Z, Y15ZR, NVX) • White (Y15ZR, NVX)" → fitment per colour
    const fitment = bullets(c("E")).map((e) => {
      const m = e.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
      return { colour: (m ? m[1] : e).trim(), models: m ? m[2].split(/,\s*/).map(normModel) : [] };
    }).filter((f) => keepsColour(slug, f.colour));
    const specs = specsBullets(c("G"), ["Material", "Compatibility", "Inclusions", "Lowering Spec", "Installation", "Available Colours"]);
    // Fork lays list fitment in the Compatibility spec rather than per colour
    const compat = specs.find((s) => /compatib/i.test(s.label))?.value || "";
    for (const f of fitment) if (!f.models.length) f.models = [...compat.matchAll(/Yamaha\s+([A-Z0-9]+)/gi)].map((m) => normModel(m[1]));
    const compatibleModels = [...new Set(fitment.flatMap((f) => f.models))];
    console.log(`- ${name}`);
    const { image, images, saved } = await fetchImages(c("B"), "accessories", slug);
    const colours = fitment.map((f) => f.colour);
    out.push(correctText(slug, {
      slug, accessoryType, name, brand, price: Math.round(parseFloat(c("C"))),
      availability: "In Stock", arrival: "2026-09-01", shareVariant: "full",
      colours, compatibleModels, fitment,
      image, images, colourImages: colourImages(colours, saved || [], name),
      highlights: bullets(c("D")),
      description: paragraphs(c("F")),
      specs,
    }));
  }
  return out;
}

/* ---------- rider gear ---------- */
const GEAR_SHEETS = [
  { sheet: "✅ Helmets (ENG)", gearType: "Helmet", price: "C", short: "D", sizes: "E", colours: "F", long: "G", spec: "H", img: "B",
    keys: ["Helmet Type", "Safety Certification", "Visor Included", "Inner Lining", "Available Sizes"] },
  { sheet: "✅ Raincoat (ENG)", gearType: "Raincoat", price: "C", short: "D", colours: "E", sizes: "F", long: "G", spec: "H", img: "B",
    keys: ["Material", "Seam Construction", "Visibility", "Available Sizes"] },
  { sheet: "✅ Spoiler (ENG)", gearType: "Helmet Spoiler", price: "C", short: "D", colours: "E", long: "F", spec: "G", img: "B",
    keys: ["Compatibility", "Material Build", "Mounting Type", "Color Options"] },
  // Image-link column added 2026-09-22, shifting the rest one to the right
  { sheet: "✅ Visor (ENG)", gearType: "Helmet Visor", price: "C", short: "D", colours: "E", long: "F", spec: "G", img: "B",
    keys: ["Compatibility", "Tint / Color", "Material", "UV Protection", "Installation"] },
];
const GEAR_BRANDS = ["KYT", "ARC", "Yamaha", "SGV", "BOGO"];

const skipped = [];

async function riderGear() {
  const out = [];
  for (const g of GEAR_SHEETS) {
    for (const r of d[g.sheet].filter((r) => r.n > 1 && isLive(r))) {
      const raw = (k) => (k ? clean(r.cells[k]?.v) : "");
      const name = raw("A");
      const slug = slugify(name);
      const fixes = CELL_CORRECTIONS[slug] || {};
      const c = (k) => (k in fixes ? fixes[k] : raw(k));
      // A highlighted row without photos is not ready for the site yet
      // (client: skip the ARC Ritz Hypershield Visor until its link lands).
      if (g.img && !c(g.img)) {
        skipped.push(`${name} — no image link in ${g.sheet.trim()}`);
        continue;
      }
      const brand = GEAR_BRANDS.find((b) => name.toUpperCase().startsWith(b.toUpperCase())) || name.split(" ")[0];
      const sizes = g.sizes ? splitList(c(g.sizes)) : [];
      const listed = liveColours(slug, splitList(fixTypos(c(g.colours))));
      const colours = listed.map((x) => x.replace(/\s*\([^)]*\)$/, ""));
      // Some colourways are made in one size only, and the sheet says so in
      // brackets — "• Yellow & Red (L) • Blue & Red (XXL)". That was being
      // thrown away with the brackets, so the page offered both sizes for
      // either colour (R6 slides 22-23). Only trust the brackets when every
      // colour has them and they name sizes this row actually lists.
      const sizeSet = new Set(sizes.map((x) => x.toUpperCase()));
      const paired = listed.map((x) => {
        const m = x.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
        return m ? { colour: m[1].trim(), sizes: splitList(m[2]) } : null;
      });
      const colourSizes =
        sizes.length > 1 &&
        paired.length > 0 &&
        paired.length === listed.length &&
        paired.every((p) => p && p.sizes.length && p.sizes.every((x) => sizeSet.has(x.toUpperCase())))
          ? paired
          : undefined;
      console.log(`- ${name}`);
      const { image, images, saved } = await fetchImages(c(g.img), "rider-gear", slug);
      out.push(correctText(slug, {
        slug, gearType: g.gearType, name, brand, price: Math.round(parseFloat(c(g.price))),
        availability: "In Stock", arrival: "2026-09-01", shareVariant: "full",
        ...(sizes.length ? { sizes } : {}),
        ...(colours.length ? { colours } : {}),
        ...(colourSizes ? { colourSizes } : {}),
        image, images, colourImages: colourImages(colours, saved || [], name),
        highlights: bullets(c(g.short)),
        description: paragraphs(c(g.long)),
        specs: specsBullets(c(g.spec), g.keys),
      }));
    }
  }
  return out;
}

/* ---------- emit ---------- */
function emit(file, typeName, importLine, header, items) {
  const body = JSON.stringify(items, null, 2)
    .replace(/^(\s+)"([A-Za-z_$][\w$]*)":/gm, "$1$2:")
    .replace(/\n\s*"colourImages": undefined,?/g, "")
    .replace(/,\n(\s*)\}/g, "\n$1}");
  const src = `${importLine}\n\n${header}\nexport const ${typeName} = ${body};\n`;
  fs.writeFileSync(path.join(repo, "src", "data", file), src);
  console.log(`wrote ${file} (${items.length})`);
}

(async () => {
  if (process.env.FRESH) fs.rmSync(PUB, { recursive: true, force: true });
  console.log("\n## Motorcycles");
  const bikes = await motorcycles();
  console.log("\n## Accessories");
  const acc = await accessories();
  console.log("\n## Rider gear");
  const gear = await riderGear();

  const gen = `/**\n * GENERATED from "JomKaki Rider Product Compilation.xlsx" (every named row)\n * on ${new Date().toISOString().slice(0, 10)}. Edit the sheet and re-run the generator rather than\n * hand-editing prices or copy here.\n */`;
  emit("motorcycles.ts", "MOTORCYCLES: Motorcycle[]", 'import type { Motorcycle } from "./types";', gen, bikes);
  emit("accessories.ts", "ACCESSORIES: AccessoryItem[]", 'import type { AccessoryItem } from "./types";', gen, acc);
  emit("riderGear.ts", "RIDER_GEAR: GearItem[]", 'import type { GearItem } from "./types";', gen, gear);
  fs.writeFileSync(path.join(PUB, "manifest.json"), JSON.stringify(imageManifest, null, 2));
  console.log(`\nTotal: ${bikes.length} bikes, ${acc.length} accessories, ${gear.length} gear`);
  if (unmatched.length) {
    console.log(`\nColour names that do not match the photo names (ask the client):\n  - ${unmatched.join("\n  - ")}`);
  }
  if (skipped.length) {
    console.log(`\nHighlighted but skipped (no photos yet):\n  - ${skipped.join("\n  - ")}`);
  }
  if (sharedFolders.length) {
    console.log(`\nTwo products pointing at one photo folder (ask the client):\n  - ${sharedFolders.join("\n  - ")}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
