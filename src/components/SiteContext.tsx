"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/types";

/**
 * Site settings from the CMS (WhatsApp numbers, email, socials, hours) for
 * client components. Server components read them with getSiteSettings().
 */
const SiteContext = createContext<SiteSettings | null>(null);

export function SiteProvider({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  return <SiteContext.Provider value={settings}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteSettings {
  const s = useContext(SiteContext);
  if (!s) throw new Error("useSite must be used inside <SiteProvider>");
  return s;
}
