"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BikeCard, ProductCard } from "./cards";
import { useI18n } from "./I18nContext";
import { ChevronDown, CloseIcon, FilterIcon } from "./icons";
import type { ThumbKind } from "./Thumb";
import type { Availability, Motorcycle } from "@/lib/types";

export interface ListingItem {
  id: string;
  bike?: Motorcycle;
  product?: {
    href: string;
    name: string;
    brand: string;
    price: number;
    meta?: string;
    thumb: ThumbKind;
    image?: string;
    availability?: Availability;
  };
  /** All filterable dimensions precomputed to strings by the server page */
  facetValues: Record<string, string>;
  /** What "sort by price" compares: the price, or a motorcycle's price rank */
  priceOrder: number;
  arrival: string;
}

export interface FacetConfig {
  key: string;
  label: string;
  /** Values as they appear in the URL — the same in every language */
  options: string[];
  /** Text shown for a value, when it differs from the value itself */
  optionLabels?: Record<string, string>;
}

type SortKey = "newest" | "price-asc" | "price-desc";

/** R6 slide 6: show 24, then count what has been seen and offer the rest. */
const PAGE_SIZE = 24;

export default function CatalogueClient({
  items,
  facets,
  newestIds,
}: {
  items: ListingItem[];
  facets: FacetConfig[];
  newestIds: string[];
}) {
  const { t: dict, fmt } = useI18n();
  const t = dict.catalogue.listing;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * The chosen filters live in the URL, not in component state.
   *
   * They used to be useState, so opening a bike and pressing Back rebuilt
   * the page from scratch with every box unticked — the client's filters
   * were gone by the time they got back to the list (R6 slide 5). Reading
   * them from the query string means Back restores the whole view, and a
   * filtered list can be linked to or reloaded.
   */
  const selected: Record<string, string[]> = {};
  for (const facet of facets) {
    const values = searchParams.getAll(facet.key);
    if (values.length) selected[facet.key] = values;
  }

  const sort = (searchParams.get("sort") as SortKey) || "newest";

  const write = (next: Record<string, string[]>, nextSort: SortKey) => {
    const params = new URLSearchParams();
    for (const facet of facets) {
      for (const value of next[facet.key] ?? []) params.append(facet.key, value);
    }
    if (nextSort !== "newest") params.set("sort", nextSort);
    const qs = params.toString();
    // replace, not push: a dozen tickboxes should not become a dozen
    // entries to press Back through on the way out of the page
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggle = (key: string, value: string) => {
    const current = selected[key] ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    write({ ...selected, [key]: next }, sort);
  };

  const labelOf = (key: string, value: string) =>
    facets.find((f) => f.key === key)?.optionLabels?.[value] ?? value;

  const activeChips = Object.entries(selected).flatMap(([key, values]) =>
    values.map((v) => ({ key, value: v }))
  );

  const matching = items.filter((item) =>
    Object.entries(selected).every(([key, values]) => {
      if (values.length === 0) return true;
      // Items may carry multiple values for one facet, joined with "|"
      const itemValues = (item.facetValues[key] ?? "").split("|");
      return values.some((v) => itemValues.includes(v));
    })
  );
  const filtered =
    sort === "price-asc"
      ? [...matching].sort((a, b) => a.priceOrder - b.priceOrder)
      : sort === "price-desc"
        ? [...matching].sort((a, b) => b.priceOrder - a.priceOrder)
        : [...matching].sort((a, b) => b.arrival.localeCompare(a.arrival));

  /**
   * How many are on screen, tied to the filter state that produced them:
   * a new filter or sort is a new list, so it starts at the first page
   * again. Keeping the key beside the count derives that during render
   * rather than correcting it afterwards in an effect.
   */
  const viewKey = searchParams.toString();
  const [page, setPage] = useState({ key: viewKey, shown: PAGE_SIZE });
  const shown = page.key === viewKey ? page.shown : PAGE_SIZE;

  const [filtersOpen, setFiltersOpen] = useState(false);
  // The panel covers the screen, so the grid behind it must not scroll with it
  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [filtersOpen]);

  const visible = filtered.slice(0, shown);
  const remaining = filtered.length - visible.length;

  const filterPanel = (
    <div className="space-y-7">
      {facets.map((facet) => (
        <fieldset key={facet.key}>
          <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {facet.label}
          </legend>
          <div className="mt-3 space-y-2.5">
            {facet.options.map((opt) => {
              const checked = (selected[facet.key] ?? []).includes(opt);
              return (
                <label key={opt} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(facet.key, opt)}
                    className="h-4 w-4 rounded-sm border-line accent-brand"
                  />
                  {facet.optionLabels?.[opt] ?? opt}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );

  /**
   * A native select sizes itself to its widest option, so the full labels
   * made the control 175px — wide enough to force the whole mobile column
   * past the viewport and leave the page scrolling sideways with the sort
   * box clipped (R7 slide 4). The phone bar gets shorter labels.
   */
  const sortControl = (compact: boolean) => (
    <span className="relative inline-flex shrink-0">
      <select
        value={sort}
        onChange={(e) => write(selected, e.target.value as SortKey)}
        aria-label={t.sort}
        className={`appearance-none rounded-md border border-line bg-paper py-2 pl-3 pr-8 font-medium text-ink transition-colors focus:border-ink focus:outline-none ${
          compact ? "text-xs" : "pl-3.5 pr-10 text-sm"
        }`}
      >
        <option value="newest">{t.newest}</option>
        <option value="price-asc">{compact ? t.priceLow : t.priceLowHigh}</option>
        <option value="price-desc">{compact ? t.priceHigh : t.priceHighLow}</option>
      </select>
      <ChevronDown
        className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted ${
          compact ? "right-2.5" : "right-3.5"
        }`}
      />
    </span>
  );

  /** Takes the slack in the phone bar, and truncates before it can overflow */
  const resultCount = (flexible: boolean) => (
    <p className={`text-sm text-muted ${flexible ? "min-w-0 flex-1 truncate text-right" : "whitespace-nowrap"}`}>
      <span className="font-bold text-ink">{filtered.length}</span>{" "}
      {filtered.length === 1 ? t.resultOne : t.resultMany}
    </p>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label={t.filters}>
        {filterPanel}
      </aside>

      <div>
        {/* Mobile: filters, count and sort share one bar that stays put
            under the site header while the grid scrolls past (R7 slide 6).
            The negative margin lets its background span the full width
            while its contents stay on the page's gutter. */}
        <div className="sticky top-[var(--header-h)] z-30 -mx-5 flex items-center gap-2 border-b border-line bg-paper/95 px-5 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8 lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="flex shrink-0 items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink"
          >
            <FilterIcon />
            {t.filters}
            {activeChips.length > 0 && (
              <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                {activeChips.length}
              </span>
            )}
          </button>
          {resultCount(true)}
          {sortControl(true)}
        </div>

        <div className="hidden flex-wrap items-center justify-between gap-3 lg:flex">
          {resultCount(false)}
          <label className="flex items-center gap-2 text-sm text-muted">
            {t.sort}
            {sortControl(false)}
          </label>
        </div>

        {/* The filter panel is its own screen on a phone, with a close
            control at the top and every choice made inside it, rather than
            a dropdown over the grid — the client found that sloppy and
            pointed at how Adidas does it (R7 slide 5). */}
        {filtersOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.filters}
            className="fixed inset-0 z-60 flex flex-col bg-paper lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">{t.filters}</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={t.closeFilters}
                className="-mr-2 rounded-md p-2 text-ink transition-colors hover:bg-surface"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-6">{filterPanel}</div>
            <div className="flex items-center gap-3 border-t border-line px-5 py-4">
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={() => write({}, sort)}
                  className="shrink-0 rounded-md border border-line px-4 py-3 text-sm font-semibold text-ink"
                >
                  {t.clearAll}
                </button>
              )}
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex-1 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white"
              >
                {fmt(filtered.length === 1 ? t.showOne : t.showMany, { n: filtered.length })}
              </button>
            </div>
          </div>
        )}

        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.key}-${chip.value}`}
                type="button"
                onClick={() => toggle(chip.key, chip.value)}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand-deep transition-colors hover:bg-brand hover:text-white sm:px-3 sm:py-1.5 sm:text-xs"
              >
                {labelOf(chip.key, chip.value)}
                <span aria-hidden>×</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => write({}, sort)}
              className="text-xs font-semibold text-muted underline underline-offset-2 hover:text-ink"
            >
              {t.clearAll}
            </button>
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
          {visible.map((item) =>
            item.bike ? (
              <BikeCard key={item.id} bike={item.bike} isNew={newestIds.includes(item.id)} />
            ) : item.product ? (
              <ProductCard
                key={item.id}
                href={item.product.href}
                name={item.product.name}
                brand={item.product.brand}
                price={item.product.price}
                meta={item.product.meta}
                kind={item.product.thumb}
                image={item.product.image}
                isNew={newestIds.includes(item.id)}
                availability={item.product.availability}
              />
            ) : null
          )}
        </div>

        {filtered.length > PAGE_SIZE && (
          <div className="mt-10 flex flex-col items-center gap-4">
            <p className="text-sm text-muted">
              {t.viewed}{" "}
              <span className="font-bold text-ink">{visible.length}</span>{" "}
              {fmt(t.viewedOf, { total: filtered.length })}
            </p>
            {remaining > 0 && (
              <button
                type="button"
                onClick={() => setPage({ key: viewKey, shown: shown + PAGE_SIZE })}
                className="rounded-md border border-ink px-8 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                {fmt(t.loadMore, { n: Math.min(PAGE_SIZE, remaining) })}
              </button>
            )}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="mt-12 border-t border-line pt-10 text-muted">
            <p className="font-semibold text-ink">{t.noMatchTitle}</p>
            <p className="mt-1 text-sm">{t.noMatchBody}</p>
          </div>
        )}
      </div>
    </div>
  );
}
