/**
 * Wording for the catalogue pages: the three listings, product detail pages,
 * product cards and the enquiry panel. See src/i18n/index.ts for the rules.
 *
 * Filter values travel in the URL (?deposit=Over+RM5,000), so they stay the
 * same in every language; `depositBands`, `yearBands` and `priceBands` map
 * those values to the label shown on screen.
 */
const en = {
  motorcycles: {
    metaTitle: "Motorcycles for Sale in Malaysia — Kuching, Bintulu, KL & Selangor",
    metaDescription:
      "New Yamaha, Honda, Modenas, SYM and more with flexible HP financing. Filter by brand, type, deposit and year — then enquire on WhatsApp.",
    blurb:
      "New motorcycles from Malaysia's most trusted brands — with flexible financing and collection at any of our branches in Kuching, Bintulu, KL & Selangor.",
  },
  riderGear: {
    metaTitle: "Rider Gear — Helmets, Visors, Spoilers & Raincoats",
    metaDescription:
      "SIRIM-approved KYT, ARC and Yamaha helmets, replacement visors, spoilers and raincoats — 100% genuine stock. Filter by type, brand, size and price, then enquire on WhatsApp.",
    blurb:
      "Helmets, helmet visors, spoilers and raincoats — genuine stock, SIRIM-certified where it matters, sized for Malaysian riders.",
    sizes: "Sizes: {sizes}",
  },
  accessories: {
    metaTitle: "Motorcycle Accessories — Sport Rims, Fork Lays & Upgrades",
    metaDescription:
      "Genuine sport rims, fork lays and bolt-on upgrades with model-matched fitment for Y15ZR, NVX, LC135 and more. Filter by type, brand and compatible model.",
    blurb:
      "Sport rims, fork lays and bolt-on upgrades — 100% genuine parts with fitment matched to your exact model. No cutting, no guesswork.",
    fits: "Fits: {models}",
  },
  facets: {
    brand: "Brand",
    type: "Type",
    deposit: "Deposit",
    year: "Year",
    availability: "Availability",
    size: "Size",
    price: "Price",
    compatibleModel: "Compatible Model",
  },
  depositBands: {
    "No Deposit Required": "No Deposit Required",
    "RM100 - RM1,000": "RM100 - RM1,000",
    "RM1,000 - RM5,000": "RM1,000 - RM5,000",
    "Over RM5,000": "Over RM5,000",
  },
  yearBands: {
    "Latest Models (2026 - Present)": "Latest Models (2026 - Present)",
    "Older Models (Before 2026)": "Older Models (Before 2026)",
  },
  priceBands: {
    "Under RM100": "Under RM100",
    "RM100 – RM500": "RM100 – RM500",
    "Over RM500": "Over RM500",
    "RM100 - RM200": "RM100 - RM200",
    "RM200 - RM300": "RM200 - RM300",
    "RM300 - RM400": "RM300 - RM400",
    "Over RM400": "Over RM400",
  },
  shell: {
    faqTitle: "Frequently Asked Questions",
  },
  listing: {
    filters: "Filters",
    closeFilters: "Close filters",
    clearAll: "Clear all",
    sort: "Sort",
    newest: "Newest",
    priceLowHigh: "Price: Low to High",
    priceHighLow: "Price: High to Low",
    priceLow: "Price: Low",
    priceHigh: "Price: High",
    resultOne: "result",
    resultMany: "results",
    showOne: "Show {n} result",
    showMany: "Show {n} results",
    viewed: "You have viewed",
    viewedOf: "of {total} items",
    loadMore: "Load {n} more",
    noMatchTitle: "No products match those filters.",
    noMatchBody: "Clear a filter or two, or WhatsApp us — we may have it in-store.",
  },
  cards: {
    new: "New",
    preOrder: "Pre-order",
    outOfStock: "Out of stock",
    fromMonthly: "From RM{monthly}",
    perMonth: "/month*",
    deposit: "Deposit: {amount}*",
    noDeposit: "No Deposit Required*",
    tnc: "*T&C Apply",
  },
  cart: {
    addLabel: "Add {name} to cart",
    addTitle: "Add to cart",
    add: "Add to Cart",
    added: "Added to Cart",
  },
  detail: {
    motorcycleTitle: "{name} Malaysia — From RM{monthly}/month",
    motorcycleDescription:
      "{name} ({cc}cc {type}) from RM{monthly}/month{deposit}. Flexible HP financing, official warranty, collection in Kuching, Bintulu, KL & Selangor. Enquire on WhatsApp.",
    metaWithDeposit: " with deposit {amount}",
    metaNoDeposit: " with no deposit required",
    gearDescription: "{excerpt}… Genuine stock at JomKaki Motor — enquire on WhatsApp.",
    accessoryDescription: "{excerpt}… 100% genuine part at JomKaki Motor — enquire on WhatsApp.",
    photoPlaceholder: "Product photography placeholder. Client imagery to follow.",
    fromMonthly: "From RM{monthly}",
    perMonth: "/month*",
    deposit: "Deposit: {amount}*",
    noDeposit: "No Deposit Required*",
    indicative:
      "Indicative instalment. Final terms depend on financing approval. T&C apply — WhatsApp us for the exact figure.",
    description: "Description",
    specifications: "Specifications",
    financingPartners: "Financing Partners",
    partnersOnly: "Financing for this model is available through these partners only.",
    youMayAlsoLike: "You May Also Like",
    viewAll: "View All",
    relatedMonthly: "From RM{monthly}/month*",
    faqTitle: "Frequently Asked Questions",
  },
  enquiry: {
    cta: "WhatsApp to Order",
    /** Display names of the option groups; the code keys stay English */
    options: {
      Colour: "Colour",
      Size: "Size",
      Compatibility: "Compatibility",
      Storage: "Storage",
    } as Record<string, string>,
    nothing: "nothing",
    comesIn: "{axis} comes in {names} only.",
    availableIn: "{colour} is available in {names} only.",
    notAvailable: "Not available with the option you picked",
    outOfStock: "Out of stock in this option. WhatsApp us to ask when it's back.",
    onlyLeft: "Only {n} left",
    inStock: "In stock",
    atBranches: " · at {branches}",
    note: "No online payment. Chat with a sales advisor, confirm stock, and collect at your nearest branch.",
  },
  gallery: {
    photoAlt: "{label} — photo {n}",
    previous: "Previous photo",
    next: "Next photo",
    view: "View photo {n}",
  },
  carousel: {
    previous: "Previous",
    next: "Next",
  },
  thumb: {
    comingSoonNamed: "{label} — photo coming soon",
    comingSoon: "Product photo coming soon",
  },
  share: {
    label: "Share",
    facebook: "Share on Facebook",
    instagram: "JomKaki Rider on Instagram",
    threads: "Share on Threads",
    email: "Share by Email",
    whatsapp: "Share on WhatsApp",
  },
};

const ms: typeof en = {
  motorcycles: {
    metaTitle: "Motosikal Untuk Dijual di Malaysia — Kuching, Bintulu, KL & Selangor",
    metaDescription:
      "Yamaha, Honda, Modenas, SYM baharu dan banyak lagi dengan pembiayaan HP yang fleksibel. Tapis mengikut jenama, jenis, deposit dan tahun — kemudian tanya melalui WhatsApp.",
    blurb:
      "Motosikal baharu daripada jenama paling dipercayai di Malaysia — dengan pembiayaan fleksibel dan pengambilan di mana-mana cawangan kami di Kuching, Bintulu, KL & Selangor.",
  },
  riderGear: {
    metaTitle: "Kelengkapan Penunggang — Topi Keledar, Visor, Spoiler & Baju Hujan",
    metaDescription:
      "Topi keledar KYT, ARC dan Yamaha yang diluluskan SIRIM, visor ganti, spoiler dan baju hujan — stok 100% tulen. Tapis mengikut jenis, jenama, saiz dan harga, kemudian tanya melalui WhatsApp.",
    blurb:
      "Topi keledar, visor, spoiler dan baju hujan — stok tulen, diperakui SIRIM di mana perlu, dengan saiz untuk penunggang Malaysia.",
    sizes: "Saiz: {sizes}",
  },
  accessories: {
    metaTitle: "Aksesori Motosikal — Rim Sport, Fork Lay & Naik Taraf",
    metaDescription:
      "Rim sport, fork lay dan naik taraf pasang terus yang tulen, dipadankan dengan model Y15ZR, NVX, LC135 dan banyak lagi. Tapis mengikut jenis, jenama dan model yang serasi.",
    blurb:
      "Rim sport, fork lay dan naik taraf pasang terus — alat ganti 100% tulen yang dipadankan tepat dengan model anda. Tanpa potong, tanpa teka-teki.",
    fits: "Sesuai: {models}",
  },
  facets: {
    brand: "Jenama",
    type: "Jenis",
    deposit: "Deposit",
    year: "Tahun",
    availability: "Ketersediaan",
    size: "Saiz",
    price: "Harga",
    compatibleModel: "Model Serasi",
  },
  depositBands: {
    "No Deposit Required": "Tanpa Deposit",
    "RM100 - RM1,000": "RM100 - RM1,000",
    "RM1,000 - RM5,000": "RM1,000 - RM5,000",
    "Over RM5,000": "Melebihi RM5,000",
  },
  yearBands: {
    "Latest Models (2026 - Present)": "Model Terkini (2026 - Kini)",
    "Older Models (Before 2026)": "Model Lama (Sebelum 2026)",
  },
  priceBands: {
    "Under RM100": "Bawah RM100",
    "RM100 – RM500": "RM100 – RM500",
    "Over RM500": "Melebihi RM500",
    "RM100 - RM200": "RM100 - RM200",
    "RM200 - RM300": "RM200 - RM300",
    "RM300 - RM400": "RM300 - RM400",
    "Over RM400": "Melebihi RM400",
  },
  shell: {
    faqTitle: "Soalan Lazim",
  },
  listing: {
    filters: "Penapis",
    closeFilters: "Tutup penapis",
    clearAll: "Kosongkan semua",
    sort: "Susun",
    newest: "Terbaru",
    priceLowHigh: "Harga: Rendah ke Tinggi",
    priceHighLow: "Harga: Tinggi ke Rendah",
    priceLow: "Harga: Rendah",
    priceHigh: "Harga: Tinggi",
    resultOne: "hasil",
    resultMany: "hasil",
    showOne: "Tunjuk {n} hasil",
    showMany: "Tunjuk {n} hasil",
    viewed: "Anda telah melihat",
    viewedOf: "daripada {total} item",
    loadMore: "Muatkan {n} lagi",
    noMatchTitle: "Tiada produk yang sepadan dengan penapis itu.",
    noMatchBody: "Buang satu atau dua penapis, atau WhatsApp kami — mungkin ada di kedai.",
  },
  cards: {
    new: "Baharu",
    preOrder: "Pra-tempahan",
    outOfStock: "Kehabisan stok",
    fromMonthly: "Dari RM{monthly}",
    perMonth: "/bulan*",
    deposit: "Deposit: {amount}*",
    noDeposit: "Tanpa Deposit*",
    tnc: "*Tertakluk pada T&S",
  },
  cart: {
    addLabel: "Tambah {name} ke troli",
    addTitle: "Tambah ke troli",
    add: "Tambah ke Troli",
    added: "Ditambah ke Troli",
  },
  detail: {
    motorcycleTitle: "{name} Malaysia — Dari RM{monthly}/bulan",
    motorcycleDescription:
      "{name} ({cc}cc {type}) dari RM{monthly}/bulan{deposit}. Pembiayaan HP fleksibel, waranti rasmi, pengambilan di Kuching, Bintulu, KL & Selangor. Tanya melalui WhatsApp.",
    metaWithDeposit: " dengan deposit {amount}",
    metaNoDeposit: " tanpa deposit",
    gearDescription: "{excerpt}… Stok tulen di JomKaki Motor — tanya melalui WhatsApp.",
    accessoryDescription: "{excerpt}… Alat ganti 100% tulen di JomKaki Motor — tanya melalui WhatsApp.",
    photoPlaceholder: "Gambar produk sementara. Gambar sebenar akan menyusul.",
    fromMonthly: "Dari RM{monthly}",
    perMonth: "/bulan*",
    deposit: "Deposit: {amount}*",
    noDeposit: "Tanpa Deposit*",
    indicative:
      "Anggaran ansuran. Terma akhir bergantung pada kelulusan pembiayaan. Tertakluk pada T&S — WhatsApp kami untuk angka yang tepat.",
    description: "Penerangan",
    specifications: "Spesifikasi",
    financingPartners: "Rakan Pembiayaan",
    partnersOnly: "Pembiayaan untuk model ini hanya tersedia melalui rakan-rakan ini.",
    youMayAlsoLike: "Anda Mungkin Juga Suka",
    viewAll: "Lihat Semua",
    relatedMonthly: "Dari RM{monthly}/bulan*",
    faqTitle: "Soalan Lazim",
  },
  enquiry: {
    cta: "Tempah melalui WhatsApp",
    options: {
      Colour: "Warna",
      Size: "Saiz",
      Compatibility: "Keserasian",
      Storage: "Storan",
    },
    nothing: "tiada",
    comesIn: "{axis} ada dalam {names} sahaja.",
    availableIn: "{colour} tersedia dalam {names} sahaja.",
    notAvailable: "Tidak tersedia dengan pilihan anda",
    outOfStock: "Kehabisan stok untuk pilihan ini. WhatsApp kami untuk tanya bila ada semula.",
    onlyLeft: "Tinggal {n} sahaja",
    inStock: "Ada stok",
    atBranches: " · di {branches}",
    note: "Tiada pembayaran dalam talian. Berbual dengan penasihat jualan, sahkan stok, dan ambil di cawangan terdekat anda.",
  },
  gallery: {
    photoAlt: "{label} — gambar {n}",
    previous: "Gambar sebelumnya",
    next: "Gambar seterusnya",
    view: "Lihat gambar {n}",
  },
  carousel: {
    previous: "Sebelumnya",
    next: "Seterusnya",
  },
  thumb: {
    comingSoonNamed: "{label} — gambar akan datang",
    comingSoon: "Gambar produk akan datang",
  },
  share: {
    label: "Kongsi",
    facebook: "Kongsi di Facebook",
    instagram: "JomKaki Rider di Instagram",
    threads: "Kongsi di Threads",
    email: "Kongsi melalui E-mel",
    whatsapp: "Kongsi di WhatsApp",
  },
};

const messages = { en, ms };
export default messages;
