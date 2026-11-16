"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BikeCard, ProductCard } from "./cards";
import { ChevronDown, FilterIcon } from "./icons";
import type { ThumbKind } from "./Thumb";
import type { Motorcycle } from "@/data/types";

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
  };
  /** All filterable dimensions precomputed to strings by the server page */
  facetValues: Record<string, string>;
  price: number;
  arrival: string;
}

export interface FacetConfig {
  key: string;
  label: string;
  options: string[];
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
      ? [...matching].sort((a, b) => a.price - b.price)
      : sort === "price-desc"
        ? [...matching].sort((a, b) => b.price - a.price)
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
                  {opt}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );

  const sortControl = (
    <span className="relative inline-flex">
      <select
        value={sort}
        onChange={(e) => write(selected, e.target.value as SortKey)}
        aria-label="Sort"
        className="appearance-none rounded-md border border-line bg-paper py-2 pl-3.5 pr-10 text-sm font-medium text-ink transition-colors focus:border-ink focus:outline-none"
      >
        <option value="newest">Newest</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
    </span>
  );

  const resultCount = (
    <p className="whitespace-nowrap text-sm text-muted">
      <span className="font-bold text-ink">{filtered.length}</span>{" "}
      {filtered.length === 1 ? "result" : "results"}
    </p>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        {filterPanel}
      </aside>

      <div>
        {/* Mobile: filters, count and sort share one row, and the panel
            overlays the grid instead of pushing it down — the client asked
            for less scrolling before the first product (R6 slide 8). */}
        <div className="flex items-center gap-2 lg:hidden">
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <FilterIcon />
              Filters
              {activeChips.length > 0 && (
                <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">
                  {activeChips.length}
                </span>
              )}
            </summary>
            <div className="absolute left-0 z-30 mt-2 max-h-[65vh] w-[min(20rem,calc(100vw-2.5rem))] overflow-y-auto rounded-lg border border-line bg-paper p-4 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
              {filterPanel}
            </div>
          </details>
          <div className="ml-auto flex items-center gap-2">
            {resultCount}
            {sortControl}
          </div>
        </div>

        <div className="hidden flex-wrap items-center justify-between gap-3 lg:flex">
          {resultCount}
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            {sortControl}
          </label>
        </div>

        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.key}-${chip.value}`}
                type="button"
                onClick={() => toggle(chip.key, chip.value)}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand-deep transition-colors hover:bg-brand hover:text-white sm:px-3 sm:py-1.5 sm:text-xs"
              >
                {chip.value}
                <span aria-hidden>×</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => write({}, sort)}
              className="text-xs font-semibold text-muted underline underline-offset-2 hover:text-ink"
            >
              Clear all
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
              />
            ) : null
          )}
        </div>

        {filtered.length > PAGE_SIZE && (
          <div className="mt-10 flex flex-col items-center gap-4">
            <p className="text-sm text-muted">
              You have viewed{" "}
              <span className="font-bold text-ink">{visible.length}</span> of{" "}
              {filtered.length} items
            </p>
            {remaining > 0 && (
              <button
                type="button"
                onClick={() => setPage({ key: viewKey, shown: shown + PAGE_SIZE })}
                className="rounded-md border border-ink px-8 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                Load {Math.min(PAGE_SIZE, remaining)} more
              </button>
            )}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="mt-12 border-t border-line pt-10 text-muted">
            <p className="font-semibold text-ink">No products match those filters.</p>
            <p className="mt-1 text-sm">Clear a filter or two, or WhatsApp us — we may have it in-store.</p>
          </div>
        )}
      </div>
    </div>
  );
}
