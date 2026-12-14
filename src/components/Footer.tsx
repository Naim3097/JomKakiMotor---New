import Link from "next/link";
import Logo from "./Logo";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons";
import type { SiteSettings, SocialSet } from "@/lib/types";

import { fmt, getDictionary, localePath, type Locale } from "@/i18n";
import type { NavKey } from "@/lib/config";

/**
 * R2 slide 14: Navigate renders as two columns to keep the footer short.
 * Split kept deliberately at shop links / everything else.
 */
const NAVIGATE_COLS: { key: NavKey; href: string }[][] = [
  [
    { key: "motorcycles", href: "/motorcycles" },
    { key: "riderGear", href: "/rider-gear" },
    { key: "accessories", href: "/accessories" },
    { key: "roadTax", href: "/road-tax" },
  ],
  [
    { key: "smartphone", href: "/smartphone" },
    { key: "sellTradeIn", href: "/sell" },
    { key: "aboutUs", href: "/about-us" },
    { key: "contactUs", href: "/contact" },
  ],
];

const RESOURCES: { key: NavKey; href: string }[] = [
  { key: "blog", href: "/blog" },
  { key: "faq", href: "/faq" },
  { key: "disclaimer", href: "/disclaimer-notice" },
  { key: "privacy", href: "/privacy-notice" },
];

function SocialRow({ set, label }: { set: SocialSet; label: string }) {
  // Region only on screen so both sets fit one row (R3 slide 6); the full
  // account name still reaches screen readers via each link's aria-label.
  const region = set.label.replace(/^JomKaki Rider\s*/, "");
  const links = [
    { href: set.facebook, name: "Facebook", Icon: FacebookIcon },
    { href: set.instagram, name: "Instagram", Icon: InstagramIcon },
    { href: set.tiktok, name: "TikTok", Icon: TikTokIcon },
  ].filter((l) => l.href);
  return (
    <div>
      <p className="text-xs font-medium text-white/45">{region}</p>
      <div className="mt-2 flex gap-4">
        {links.map(({ href, name, Icon }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={fmt(label, { account: set.label, network: name })} className="text-white/60 transition-colors hover:text-white">
            <Icon className="h-[18px] w-[18px]" />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Footer({ site, lang }: { site: SiteSettings; lang: Locale }) {
  const t = getDictionary(lang).common;
  const to = (p: string) => localePath(lang, p);
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-20 lg:grid-cols-4">
        <div className="space-y-7">
          <Logo size="footer" />
          <p className="max-w-xs text-sm leading-relaxed text-white/60">
            {t.footer.blurb}
          </p>
          {/* Side by side to keep the footer short (R3 slide 6) */}
          <div className="flex flex-wrap gap-x-10 gap-y-5">
            <SocialRow set={site.socials.kl} label={t.footer.socialOn} />
            <SocialRow set={site.socials.sarawak} label={t.footer.socialOn} />
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{t.footer.navigate}</h3>
          <div className="mt-5 grid grid-cols-2 gap-x-6">
            {NAVIGATE_COLS.map((col, i) => (
              <ul key={i} className="space-y-3">
                {col.map((l) => (
                  <li key={l.href}>
                    <Link href={to(l.href)} className="text-sm text-white/75 transition-colors hover:text-white">
                      {t.nav[l.key]}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{t.footer.hours}</h3>
          <ul className="mt-5 space-y-4">
            {site.hours.map((h) => (
              <li key={h.days} className="text-sm">
                <span className="block text-white/85">{h.days}</span>
                <span className="text-white/55">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{t.footer.resources}</h3>
          <ul className="mt-5 space-y-3">
            {RESOURCES.map((l) => (
              <li key={l.href}>
                <Link href={to(l.href)} className="text-sm text-white/75 transition-colors hover:text-white">
                  {t.nav[l.key]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-white/40 sm:px-8">
          {site.copyright}
        </p>
      </div>
    </footer>
  );
}
