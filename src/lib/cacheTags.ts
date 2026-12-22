/**
 * Data-cache tags for CMS content, one per collection or global. Kept apart
 * from lib/cms.ts so the Payload hooks can import them without pulling in
 * the Payload config (which would import itself).
 */
export const TAGS = {
  motorcycles: "cms:motorcycles",
  "rider-gear": "cms:rider-gear",
  accessories: "cms:accessories",
  phones: "cms:phones",
  brands: "cms:brands",
  "financing-partners": "cms:financing-partners",
  posts: "cms:posts",
  faqs: "cms:faqs",
  reviews: "cms:reviews",
  branches: "cms:branches",
  media: "cms:media",
  "site-settings": "cms:site-settings",
  homepage: "cms:homepage",
  "smartphone-page": "cms:smartphone-page",
  "legal-pages": "cms:legal-pages",
  navigation: "cms:navigation",
  "shop-pages": "cms:shop-pages",
  "sell-page": "cms:sell-page",
  "about-page": "cms:about-page",
} as const;
