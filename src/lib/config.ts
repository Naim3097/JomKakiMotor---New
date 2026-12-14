/**
 * Fixed facts that live in code rather than the CMS: the site's address and
 * name (used for canonical URLs and structured data) and the navigation,
 * which mirrors the route structure.
 */
import type { Dictionary } from "@/i18n";

export const SITE_URL = "https://www.jomkaki.com.my";
export const SITE_NAME = "JomKaki Rider";

/** Main navigation. Labels are keys of the dictionary's common.nav. */
export type NavKey = keyof Dictionary["common"]["nav"];
export const NAV_LINKS: { key: NavKey; href: string; children?: { key: NavKey; href: string }[] }[] = [
  { key: "home", href: "/" },
  { key: "shop", href: "/motorcycles", children: [
    { key: "motorcycles", href: "/motorcycles" },
    { key: "riderGear", href: "/rider-gear" },
    { key: "accessories", href: "/accessories" },
  ]},
  { key: "sell", href: "/sell" },
  { key: "smartphone", href: "/smartphone" },
  { key: "aboutUs", href: "/about-us" },
  { key: "faq", href: "/faq" },
  { key: "blog", href: "/blog" },
  { key: "contactUs", href: "/contact" },
];
