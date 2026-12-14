import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";

/**
 * Language routing. Every public page lives under app/(frontend)/[lang]:
 *   /ms/...  → served as is (Bahasa Malaysia)
 *   /en/...  → redirected to the plain address, so English has one URL
 *   /...     → rewritten internally to /en/... (English)
 * The admin, its API, Next internals and files with an extension are left
 * alone (see matcher).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (first === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  if ((LOCALES as readonly string[]).includes(first)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
