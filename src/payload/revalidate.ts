import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";
import { revalidateTag } from "next/cache";
import { TAGS } from "@/lib/cacheTags";

type TagKey = keyof typeof TAGS;

/**
 * Expire a content type's cached data the moment an editor saves it, so the
 * next visit renders the change. `expire: 0` rather than "max": with "max"
 * the first visit after a save still shows the old version, which reads to
 * an editor checking their work as "it didn't save".
 *
 * Outside a Next.js request (the seed script, `payload migrate`) there is no
 * cache to expire and revalidateTag throws, so that case is ignored.
 */
function expire(key: TagKey) {
  try {
    revalidateTag(TAGS[key], { expire: 0 });
  } catch {
    // not running inside Next.js
  }
}

export const revalidateCollection = (
  key: TagKey,
): { afterChange: CollectionAfterChangeHook[]; afterDelete: CollectionAfterDeleteHook[] } => ({
  afterChange: [
    ({ doc }) => {
      expire(key);
      return doc;
    },
  ],
  afterDelete: [
    ({ doc }) => {
      expire(key);
      return doc;
    },
  ],
});

export const revalidateGlobal = (key: TagKey): GlobalAfterChangeHook[] => [
  ({ doc }) => {
    expire(key);
    return doc;
  },
];
