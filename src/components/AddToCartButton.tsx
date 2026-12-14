"use client";

import { useState } from "react";
import { useCart, type CartInput } from "./CartContext";
import { useI18n } from "./I18nContext";
import { CartIcon, CheckIcon } from "./icons";

export type CartProduct = CartInput;

/**
 * Two shapes, per R2: a corner icon on product cards (slide 18) and a full
 * button beside the WhatsApp CTA on detail pages (slides 19, 21, 22).
 */
export default function AddToCartButton({
  product,
  variant = "icon",
  className = "",
}: {
  product: CartProduct;
  variant?: "icon" | "button";
  className?: string;
}) {
  const { add } = useCart();
  const { t: dict, fmt } = useI18n();
  const t = dict.catalogue.cart;
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    // Cards wrap the button in a Link — keep the click from navigating.
    e.preventDefault();
    e.stopPropagation();
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  if (variant === "icon") {
    // Smaller on phones: a half-width card leaves the image about 156px
    // across, where the full-size badge took a quarter of that width and
    // sat on the bike (R6 slide 7).
    return (
      <button
        type="button"
        onClick={handleAdd}
        aria-label={fmt(t.addLabel, { name: product.name })}
        title={t.addTitle}
        className={`flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-sm transition hover:bg-brand-deep sm:h-9 sm:w-9 ${className}`}
      >
        {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`inline-flex items-center justify-center gap-2.5 rounded-lg border border-ink bg-transparent px-8 py-3.5 text-base font-semibold tracking-[-0.01em] text-ink transition-colors hover:bg-ink hover:text-white ${className}`}
    >
      {added ? <CheckIcon className="h-[18px] w-[18px]" /> : <CartIcon className="h-[18px] w-[18px]" />}
      {added ? t.added : t.add}
    </button>
  );
}
