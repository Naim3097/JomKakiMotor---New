import Link from "next/link";
import Logo from "./Logo";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./icons";
import type { NavigationContent, NavLink, SiteSettings, SocialSet } from "@/lib/types";

import { fmt, getDictionary, localeHref, type Locale } from "@/i18n";

function SocialRow({ set, label }: { set: SocialSet; label: string }) {
  // Region only on screen so the sets fit side by side (R3 slide 6); the full
  // account name still reaches screen readers via each link's aria-label.
  const region = set.label.replace(/^JomKaki Rider\s*/, "") || set.label;
  const links = [
    { href: set.facebook, name: "Facebook", Icon: FacebookIcon },
    { href: set.instagram, name: "Instagram", Icon: InstagramIcon },
    { href: set.tiktok, name: "TikTok", Icon: TikTokIcon },
  ].filter((l) => l.href);
  if (!links.length) return null;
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

function FooterLink({ link, lang }: { link: NavLink; lang: Locale }) {
  const className = "text-sm text-white/75 transition-colors hover:text-white";
  const href = localeHref(lang, link.href);
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {link.label}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label}
    </a>
  );
}

/** Content from Header & footer and Site settings in the CMS. */
export default function Footer({
  site,
  nav,
  lang,
}: {
  site: SiteSettings;
  nav: NavigationContent["footer"];
  lang: Locale;
}) {
  const t = getDictionary(lang).common;
  // R2 slide 14: Navigate renders as two columns to keep the footer short
  const half = Math.ceil(nav.navigateLinks.length / 2);
  const columns = [nav.navigateLinks.slice(0, half), nav.navigateLinks.slice(half)];
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-20 lg:grid-cols-4">
        <div className="space-y-7">
          <Logo size="footer" image={nav.logo} />
          {nav.blurb && (
            <p className="max-w-xs text-sm leading-relaxed text-white/60">{nav.blurb}</p>
          )}
          {/* Side by side to keep the footer short (R3 slide 6) */}
          {nav.showSocials && site.socials.length > 0 && (
            <div className="flex flex-wrap gap-x-10 gap-y-5">
              {site.socials.map((set) => (
                <SocialRow key={set.label} set={set} label={t.footer.socialOn} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{nav.navigateTitle}</h3>
          <div className="mt-5 grid grid-cols-2 gap-x-6">
            {columns.map((col, i) => (
              <ul key={i} className="space-y-3">
                {col.map((l) => (
                  <li key={`${l.href}-${l.label}`}>
                    <FooterLink link={l} lang={lang} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{nav.hoursTitle}</h3>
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
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{nav.resourcesTitle}</h3>
          <ul className="mt-5 space-y-3">
            {nav.resourcesLinks.map((l) => (
              <li key={`${l.href}-${l.label}`}>
                <FooterLink link={l} lang={lang} />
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
