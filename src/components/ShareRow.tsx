import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  ThreadsIcon,
  WhatsAppIcon,
} from "./icons";
import { getDictionary, localePath, type Locale } from "@/i18n";
import { SITE_URL } from "@/lib/config";
import { getSiteSettings } from "@/lib/cms";

/**
 * Share row — R3 slide 7 fixes the set to Facebook, Instagram, Threads,
 * Email and WhatsApp (X removed). "full" adds Threads; "compact" is the
 * four-icon set used on shorter product pages.
 */
export default async function ShareRow({
  lang,
  path,
  title,
  variant,
}: {
  lang: Locale;
  /** Language-neutral path; the shared link is the page in `lang` */
  path: string;
  title: string;
  variant: "full" | "compact";
}) {
  const { socials } = await getSiteSettings(lang);
  const t = getDictionary(lang).catalogue.share;
  const url = `${SITE_URL}${localePath(lang, path)}`;
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(`${title} — ${url}`);

  const links = [
    {
      label: t.facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      icon: <FacebookIcon />,
    },
    {
      // Instagram has no web share intent — links to the profile per client
      // list. Read from Site settings so a handle change cannot leave this behind.
      label: t.instagram,
      href: socials.find((s) => s.instagram)?.instagram ?? "https://www.instagram.com/jomkakirider",
      icon: <InstagramIcon />,
    },
    ...(variant === "full"
      ? [
          {
            label: t.threads,
            href: `https://www.threads.net/intent/post?text=${text}`,
            icon: <ThreadsIcon />,
          },
        ]
      : []),
    {
      label: t.email,
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${text}`,
      icon: <MailIcon />,
    },
    {
      label: t.whatsapp,
      href: `https://wa.me/?text=${text}`,
      icon: <WhatsAppIcon className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex items-center gap-1.5">
      <span className="mr-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">{t.label}</span>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          className="rounded-md p-2 text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          {l.icon}
        </a>
      ))}
    </div>
  );
}
