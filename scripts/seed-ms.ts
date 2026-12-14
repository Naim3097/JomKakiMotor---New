/** `npm run seed:ms` — fill empty Bahasa Malaysia translations (see malay.ts). */
import config from "@payload-config";
import { getPayload } from "payload";
import { applyMalay } from "./malay";

const payload = await getPayload({ config });
await applyMalay(payload);
process.exit(0);
