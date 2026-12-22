"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n } from "./I18nContext";
import logo from "../../public/brand/jomkaki-rider-logo.png";
import type { CmsImage } from "@/lib/types";

/**
 * Official JomKaki Rider lockup (R2 slide 2 — replaced the older JomKaki
 * Motor mark). Orange on transparent, works on light and dark surfaces. Sourced
 * from the client's supplied artwork; do not recreate or recolour.
 */
export default function Logo({
  size = "header",
  className = "",
  image,
}: {
  /** A logo uploaded under Header & footer; the official lockup when absent */
  image?: CmsImage;
  /** kept for call-site compatibility; the asset carries its own colours */
  onDark?: boolean;
  size?: "header" | "footer";
  className?: string;
}) {
  const { t, href } = useI18n();
  return (
    <Link
      href={href("/")}
      className={`inline-flex shrink-0 items-center ${className}`}
      aria-label={t.common.header.logoHome}
    >
      <Image
        {...(image?.url
          ? { src: image.url, width: image.width ?? 400, height: image.height ?? 160 }
          : { src: logo })}
        alt={image?.alt ?? "JomKaki Rider"}
        priority={size === "header"}
        className={size === "header" ? "h-12 w-auto md:h-14" : "h-24 w-auto"}
      />
    </Link>
  );
}
