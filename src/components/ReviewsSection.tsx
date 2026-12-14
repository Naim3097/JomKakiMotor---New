import { StarIcon } from "./icons";
import { fmt, getDictionary, type Locale } from "@/i18n";
import type { Review } from "@/lib/types";

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <div className="flex gap-0.5 text-brand" aria-label={fmt(label, { rating })}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} className="h-3.5 w-3.5" filled={n <= rating} />
      ))}
    </div>
  );
}

/** Reviews are entered by hand in the CMS; the homepage omits the section until there are any. */
export default function ReviewsSection({
  reviews,
  profileUrl,
  lang,
}: {
  reviews: Review[];
  profileUrl?: string;
  lang: Locale;
}) {
  const t = getDictionary(lang).home.reviews;
  const avg =
    Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;

  return (
    <div>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <p className="eyebrow text-brand">{t.eyebrow}</p>
          <h2 className="display-2 mt-3 text-ink">{t.title}</h2>
          <div className="mt-5 flex items-baseline gap-4">
            <span className="font-display text-5xl font-semibold tracking-[-0.03em] text-ink">
              {avg.toFixed(1)}
            </span>
            <div>
              <Stars rating={Math.round(avg)} label={t.stars} />
              <p className="mt-1 text-xs text-muted">{t.source}</p>
            </div>
          </div>
        </div>
        {profileUrl && (
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-ink underline-offset-4 hover:underline"
          >
            {t.seeAll}
          </a>
        )}
      </div>

      <div className="no-scrollbar mt-12 flex snap-x gap-10 overflow-x-auto border-t border-line pt-10">
        {reviews.map((r) => (
          <blockquote key={r.name + r.text.slice(0, 12)} className="w-80 shrink-0 snap-start">
            <Stars rating={r.rating} label={t.stars} />
            <p className="mt-4 text-[17px] leading-relaxed text-ink">{r.text}</p>
            <footer className="mt-4 text-xs font-medium text-muted">{r.name}</footer>
          </blockquote>
        ))}
      </div>

    </div>
  );
}
