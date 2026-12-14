"use client";

import { useState } from "react";
import AddToCartButton, { type CartProduct } from "./AddToCartButton";
import { useI18n } from "./I18nContext";
import { useProductMedia } from "./ProductMedia";
import WaButton from "./WaButton";
import { productEnquiry } from "@/lib/whatsapp";
import type { StockRow } from "@/lib/types";

/**
 * Variant pickers (size / colour / storage) feeding the prefilled WhatsApp
 * message, so every chat starts qualified.
 */
export default function ProductEnquiry({
  productName,
  path,
  number,
  cta,
  options = [],
  stretch = false,
  note = true,
  cartItem,
  fitment,
  colourSizes,
  colourImages,
  stock,
}: {
  productName: string;
  path: string;
  number: string;
  cta?: string;
  options?: { label: string; values: string[] }[];
  /** Fill the parent's height and pin the CTA to the bottom (grid alignment) */
  stretch?: boolean;
  /** Show the "no online payment" reassurance under the CTA */
  note?: boolean;
  /** When set, an Add to Cart button renders beside the WhatsApp CTA (R2) */
  cartItem?: CartProduct;
  /**
   * Colour ↔ bike-model compatibility (rims). Adds a "Compatibility" picker
   * beside Colour; a buyer can never pair e.g. an Orange 3 Bintang with an
   * NVX. The client renamed this from "Your Bike Model" in R6 (slides 24-39).
   */
  fitment?: { colour: string; models: string[] }[];
  /**
   * Colour ↔ size availability (helmets). Same idea on a different axis:
   * the ARC Ritz YF1 comes in Yellow & Red in L only, Blue & Red in XXL
   * only, and the page has to say so (R6 slides 22-23).
   */
  colourSizes?: { colour: string; sizes: string[] }[];
  /** Colour option → gallery photo; picking a colour shows that photo */
  colourImages?: Record<string, string>;
  /** Per-variant stock from the CMS; absent when the product does not track stock */
  stock?: StockRow[];
}) {
  const { lang, t: dict, fmt } = useI18n();
  const t = dict.catalogue.enquiry;
  /** Option group names stay English in code (they key picks and stock); this is what shows */
  const groupName = (label: string) => t.options[label] ?? label;
  const [picks, setPicks] = useState<Record<string, string>>({});
  const { setFocus } = useProductMedia();

  const COLOUR = "Colour";

  /**
   * Colour pairs with at most one other axis — the bike model a rim fits, or
   * the size a helmet colourway is made in. Both work the same way, so they
   * share one code path.
   */
  const pairing = fitment?.length
    ? { label: "Compatibility", rows: fitment.map((f) => ({ colour: f.colour, values: f.models })) }
    : colourSizes?.length
      ? { label: "Size", rows: colourSizes.map((c) => ({ colour: c.colour, values: c.sizes })) }
      : null;

  let groups = options;
  /**
   * Which values each paired group can still offer. Unavailable options are
   * shown struck through rather than removed: the client asked for the
   * restriction to be *indicated*, and a chip that silently disappears tells
   * a buyer nothing about why (R6 slides 22-23).
   */
  const allowed: Record<string, string[]> = {};
  if (pairing) {
    const declared = options.find((o) => o.label === pairing.label)?.values;
    const axisValues = declared?.length
      ? declared
      : [...new Set(pairing.rows.flatMap((r) => r.values))];
    const colourValues = [...new Set(pairing.rows.map((r) => r.colour))];
    groups = [
      { label: pairing.label, values: axisValues },
      { label: COLOUR, values: colourValues },
      ...options.filter((o) => o.label !== COLOUR && o.label !== pairing.label),
    ];
    const pickedAxis = picks[pairing.label];
    const pickedColour = picks[COLOUR];
    allowed[pairing.label] = pickedColour
      ? pairing.rows.filter((r) => r.colour === pickedColour).flatMap((r) => r.values)
      : axisValues;
    allowed[COLOUR] = pickedAxis
      ? pairing.rows.filter((r) => r.values.includes(pickedAxis)).map((r) => r.colour)
      : colourValues;
  }

  /** The sentence under a group that spells out what the other pick allows. */
  const hintFor = (label: string) => {
    if (!pairing || !allowed[label]) return null;
    const list = allowed[label];
    const group = groups.find((g) => g.label === label);
    if (!group || list.length >= group.values.length) return null;
    const names = list.join(", ") || t.nothing;
    return label === COLOUR
      ? fmt(t.comesIn, { axis: picks[pairing.label], names })
      : fmt(t.availableIn, { colour: picks[COLOUR], names });
  };

  const pick = (label: string, value: string) => {
    if (label === COLOUR && colourImages?.[value]) setFocus(colourImages[value]);
    setPicks((prev) => {
      const next = { ...prev, [label]: prev[label] === value ? "" : value };
      // Changing the bike or size can invalidate the colour already chosen
      if (pairing && label === pairing.label && next[COLOUR] && next[label]) {
        const ok = pairing.rows.find((r) => r.colour === next[COLOUR])?.values.includes(next[label]);
        if (!ok) next[COLOUR] = "";
      }
      return next;
    });
  };

  const extras = Object.entries(picks)
    .filter(([, v]) => v)
    .map(([k, v]) => `${groupName(k)}: ${v}`)
    .join(", ");
  const href = productEnquiry(number, productName, path, extras || undefined, lang);

  /**
   * Stock for the buyer's picks, once they have chosen a full variant: the
   * colour, plus the size or bike model when the product pairs colour with
   * one. Rows without a branch count toward the total but name no branch.
   */
  const stockStatus = (() => {
    if (!stock) return null;
    const colour = picks[COLOUR];
    if (!colour) return null;
    const axis = pairing?.label;
    const axisPick = axis ? picks[axis] : undefined;
    if (axis && !axisPick) return null;
    const rows = stock.filter(
      (r) =>
        r.colour === colour &&
        (axis !== "Size" || r.size === axisPick) &&
        (axis !== "Compatibility" || r.model === axisPick)
    );
    const qty = rows.reduce((n, r) => n + r.quantity, 0);
    const branches = [...new Set(rows.filter((r) => r.quantity > 0 && r.branch).map((r) => r.branch))];
    return { qty, branches };
  })();

  // Carry the chosen colour/size into the cart line (R3 slide 8)
  const chosen = Object.fromEntries(
    Object.entries(picks).filter(([, v]) => v)
  );

  return (
    <div className={`flex flex-col gap-6 ${stretch ? "h-full" : ""}`}>
      {/* A group with nothing in it rendered as a bare heading — the
          Y16ZR-R Pramac page showed the word COLOUR with no swatches under
          it, which read as broken (R5 slide 6). */}
      {groups.filter((opt) => opt.values.length > 0).map((opt) => (
        <div key={opt.label}>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {groupName(opt.label)}
            {picks[opt.label] && (
              <span className="ml-2 font-medium normal-case tracking-normal text-ink">
                {picks[opt.label]}
              </span>
            )}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {opt.values.map((v) => {
              const active = picks[opt.label] === v;
              const off = Boolean(allowed[opt.label]) && !allowed[opt.label].includes(v);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => pick(opt.label, v)}
                  aria-pressed={active}
                  disabled={off}
                  title={off ? t.notAvailable : undefined}
                  className={`min-w-11 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
                    off
                      ? "cursor-not-allowed border-line bg-surface text-muted line-through"
                      : active
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-paper text-ink hover:border-brand hover:text-brand"
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
          {hintFor(opt.label) && (
            <p className="mt-2 text-xs text-muted">{hintFor(opt.label)}</p>
          )}
        </div>
      ))}
      <div className={stretch ? "mt-auto" : ""}>
        {stockStatus && (
          <p
            role="status"
            className={`mb-4 text-sm font-medium ${
              stockStatus.qty === 0 ? "text-brand" : stockStatus.qty <= 3 ? "text-ink" : "text-wa"
            }`}
          >
            {stockStatus.qty === 0
              ? t.outOfStock
              : stockStatus.qty <= 3
                ? fmt(t.onlyLeft, { n: stockStatus.qty })
                : t.inStock}
            {stockStatus.qty > 0 && stockStatus.branches.length > 0 && (
              <span className="font-normal text-muted">
                {fmt(t.atBranches, { branches: stockStatus.branches.join(", ") })}
              </span>
            )}
          </p>
        )}
        <div className={`flex flex-col gap-3 ${stretch ? "" : "sm:flex-row sm:flex-wrap sm:items-center"}`}>
          <WaButton href={href} size="lg" className={stretch ? "w-full" : "w-full sm:w-auto"}>
            {cta ?? t.cta}
          </WaButton>
          {cartItem && (
            <AddToCartButton
              product={{ ...cartItem, options: chosen }}
              variant="button"
              className={stretch ? "w-full" : "w-full sm:w-auto"}
            />
          )}
        </div>
        {note && (
          <p className="mt-3 text-xs leading-relaxed text-muted">{t.note}</p>
        )}
      </div>
    </div>
  );
}
