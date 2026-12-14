import { SITE_URL } from "@/lib/config";
import { fmt, getDictionary, localePath, type Locale } from "@/i18n";

/** Build a wa.me deep link with a URL-encoded prefilled message. */
export function waLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const msg = (lang: Locale) => getDictionary(lang).common.whatsapp;

/**
 * Product enquiry — arrives pre-qualified with product name and page URL.
 * `path` is language-neutral ("/motorcycles/x"); the link points at the page
 * in the buyer's language.
 */
export function productEnquiry(
  number: string,
  productName: string,
  path: string,
  extras?: string,
  lang: Locale = "en"
): string {
  return waLink(
    number,
    fmt(msg(lang).product, {
      product: productName,
      extras: extras ? ` (${extras})` : "",
      url: `${SITE_URL}${localePath(lang, path)}`,
    })
  );
}

/**
 * Pre-filled openers for the general enquiry buttons. The number comes from
 * Site settings in the CMS, so each is a function of it.
 */
export const generalEnquiry = (number: string, lang: Locale = "en") => waLink(number, msg(lang).general);
export const phoneOrderEnquiry = (number: string, lang: Locale = "en") => waLink(number, msg(lang).phoneOrder);
export const sellEnquiry = (number: string, lang: Locale = "en") => waLink(number, msg(lang).sell);
export const tradeInEnquiry = (number: string, lang: Locale = "en") => waLink(number, msg(lang).tradeIn);
export const roadtaxEnquiry = (number: string, lang: Locale = "en") => waLink(number, msg(lang).roadTax);
