"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./icons";
import { useSite } from "./SiteContext";
import { generalEnquiry, phoneOrderEnquiry } from "@/lib/whatsapp";
import { stripLocale } from "@/i18n";
import { useI18n } from "./I18nContext";

/**
 * Sticky WhatsApp entry point — context-aware number. The classic round
 * WhatsApp-logo button per R3 feedback (official glyph on WhatsApp green).
 */
export default function WhatsAppFab() {
  const pathname = usePathname();
  const { whatsappMotor, whatsappPhone } = useSite();
  const { lang, t } = useI18n();
  const isPhone = stripLocale(pathname ?? "/").startsWith("/smartphone");
  const href = isPhone ? phoneOrderEnquiry(whatsappPhone, lang) : generalEnquiry(whatsappMotor, lang);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.common.whatsapp.fabLabel}
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_24px_rgba(0,0,0,0.22)] transition-transform hover:-translate-y-0.5"
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}
