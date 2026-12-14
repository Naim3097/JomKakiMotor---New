import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "../revalidate";
import { anyone, isAdmin } from "../access";

/**
 * The client's own legal wording (K Trading Sdn. Bhd.'s Disclaimer Notice
 * document). Only Admins may change it.
 */
export const LegalPages: GlobalConfig = {
  slug: "legal-pages",
  label: "Legal pages",
  admin: { group: "Settings" },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: revalidateGlobal("legal-pages") },
  fields: [
    { name: "disclaimer", label: "Disclaimer Notice", type: "richText", localized: true },
    { name: "privacy", label: "Privacy Notice", type: "richText", localized: true },
  ],
};
