"use client";

import { useMemo } from "react";
import Link from "next/link";
import { LinkButton } from "./Button";
import { describeOptions, useCart } from "./CartContext";
import WaButton from "./WaButton";
import { TrashIcon } from "./icons";
import { SITE_URL } from "@/lib/config";
import { useSite } from "./SiteContext";
import { rm } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { stripLocale } from "@/i18n";
import { useI18n } from "./I18nContext";

/**
 * Cart contents + WhatsApp checkout. There is no online payment — the order
 * summary is handed to a sales advisor as a prefilled WhatsApp message.
 */
export default function CartPageClient({ validPaths }: { validPaths: string[] }) {
  const { items, setQty, remove, clear } = useCart();
  const { whatsappMotor } = useSite();
  const { t: dict, href, fmt } = useI18n();
  const t = dict.info.cart;

  /**
   * A saved line can name a product the catalogue no longer carries — the six
   * bikes the client discontinued at R4, say, or anything whose slug changed
   * in a re-import. Those lines used to link straight to the 404 page, so they
   * are now shown without a link, marked, and kept out of both the total and
   * the WhatsApp order.
   */
  const live = useMemo(() => new Set(validPaths), [validPaths]);
  // Saved hrefs are language-neutral; stripLocale also copes with any line
  // saved with a /ms prefix, so both languages see the same cart.
  const isLive = (path: string) => live.has(stripLocale(path));
  const inStock = items.filter((i) => isLive(i.href));

  if (items.length === 0) {
    return (
      <div className="border-t border-line pt-10">
        <p className="text-lg font-semibold text-ink">{t.emptyTitle}</p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{t.emptyBody}</p>
        <div className="mt-7">
          <LinkButton href={href("/motorcycles")} variant="brand">
            {t.browse}
          </LinkButton>
        </div>
      </div>
    );
  }

  // Colour/size travels with each line into WhatsApp (R3 slide 8)
  const orderLines = inStock
    .map((i) => {
      const opts = describeOptions(i.options, dict.catalogue.enquiry.options);
      const amount = i.monthly ? fmt(t.order.monthly, { amount: i.monthly }) : rm(i.price * i.qty);
      return `• ${i.name}${opts ? ` (${opts})` : ""} × ${i.qty} — ${amount}`;
    })
    .join("\n");
  // Financed lines have no cash amount, so they count as zero here
  const total = inStock.reduce((sum, i) => sum + (i.monthly ? 0 : i.price * i.qty), 0);
  const message = `${t.order.intro}\n${orderLines}\n\n${fmt(t.order.total, {
    total: rm(total),
  })}\n${SITE_URL}${href("/cart")}`;

  const qtyBtn =
    "flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink transition-colors hover:border-ink disabled:opacity-40";

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-16">
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => {
          const opts = describeOptions(item.options, dict.catalogue.enquiry.options);
          const available = isLive(item.href);
          return (
            <li key={item.key} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted">{item.brand}</p>
                {available ? (
                  <Link
                    href={href(stripLocale(item.href))}
                    className="text-[15px] font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <p className="text-[15px] font-semibold text-muted">{item.name}</p>
                )}
                {/* Chosen colour / size (R3 slide 8) */}
                {opts && <p className="mt-0.5 text-xs text-muted">{opts}</p>}
                {available ? (
                  <p className="mt-0.5 text-sm font-semibold text-brand">
                    {item.monthly ? fmt(t.fromMonthly, { amount: item.monthly }) : rm(item.price)}
                  </p>
                ) : (
                  <p className="mt-0.5 text-sm font-semibold text-muted">
                    {t.unavailable}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty(item.key, item.qty - 1)}
                  aria-label={fmt(t.reduceQty, { name: item.name })}
                  className={qtyBtn}
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold text-ink">{item.qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(item.key, item.qty + 1)}
                  aria-label={fmt(t.increaseQty, { name: item.name })}
                  className={qtyBtn}
                >
                  +
                </button>
              </div>
              <p className="w-24 text-right text-[15px] font-semibold text-ink">
                {item.monthly || !available ? "—" : rm(item.price * item.qty)}
              </p>
              <button
                type="button"
                onClick={() => remove(item.key)}
                aria-label={fmt(t.removeItem, { name: item.name })}
                className="text-muted transition-colors hover:text-ink"
              >
                <TrashIcon className="h-[18px] w-[18px]" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="h-fit rounded-lg bg-surface p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          {t.summary}
        </h2>
        <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
          <span className="text-sm text-muted">
            {inStock.some((i) => i.monthly) ? t.totalExFinanced : t.total}
          </span>
          <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
            {rm(total)}
          </span>
        </div>
        {/* Nothing to send if every saved line has since been discontinued */}
        {inStock.length > 0 ? (
          <>
            <div className="mt-6">
              <WaButton href={waLink(whatsappMotor, message)} size="lg" className="w-full">
                {t.orderWhatsapp}
              </WaButton>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{t.noPayment}</p>
          </>
        ) : (
          <>
            <div className="mt-6">
              <LinkButton href={href("/motorcycles")} variant="brand" className="w-full">
                {t.browse}
              </LinkButton>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{t.allGone}</p>
          </>
        )}
        <button
          type="button"
          onClick={clear}
          className="mt-5 text-xs font-semibold text-muted underline underline-offset-2 transition-colors hover:text-ink"
        >
          {t.clear}
        </button>
      </div>
    </div>
  );
}
