import Image from "next/image";
import Link from "next/link";
import SearchBox from "./SearchBox";
import { getDictionary, localePath, type Locale } from "@/i18n";
import type { SearchEntry } from "@/lib/catalog";
import type { Brand } from "@/lib/types";

/**
 * Search + brand index as a structured logo-wall grid.
 * R2 slide 6: the search bar spans the full section width and the count
 * label is gone; brand cells render full-colour official logos once the
 * client uploads a logo for the brand in the CMS.
 * 15 brands fill the grid exactly: 3 cols × 5 rows on mobile,
 * 5 cols × 3 rows from sm up — no ragged rows, no orphans.
 */
export default function BrandWall({
  searchIndex,
  brands,
  lang,
}: {
  searchIndex: SearchEntry[];
  brands: Brand[];
  lang: Locale;
}) {
  const t = getDictionary(lang).home.brands;
  return (
    <div>
      <div className="w-full">
        <SearchBox index={searchIndex} placeholder={t.searchPlaceholder} />
      </div>
      {/* Open logo wall — no cell borders (client feedback R5) */}
      <ul className="mt-8 grid grid-cols-3 gap-x-6 gap-y-4 sm:grid-cols-5">
        {brands.map((brand) => (
          <li key={brand.name}>
            <Link
              href={`${localePath(lang, brand.href)}?brand=${encodeURIComponent(brand.name)}`}
              className="group flex h-full min-h-[88px] items-center justify-center px-3 py-5 text-center font-display text-sm font-semibold tracking-[-0.01em] text-muted transition-colors hover:text-brand sm:text-base"
            >
              {brand.logo ? (
                // R3 slide 4: every logo occupies the same optical box.
                // Fitting inside a fixed width AND height (rather than
                // capping height alone) keeps wide wordmarks and squarish
                // marks visually equal in weight.
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  width={130}
                  height={48}
                  className="h-12 w-full max-w-[130px] object-contain"
                />
              ) : (
                brand.name
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
