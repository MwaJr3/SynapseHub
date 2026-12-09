/**
 * Owned-key inventory for local storage.
 *
 * The privacy policy's "clear local data" control may only remove keys this
 * site created. Anything else that happens to live on the same origin
 * (browser tooling, future integrations, unrelated experiments) must survive a
 * reset — the old behaviour of wiping every key on the origin could not be
 * undone, which is both destructive and at odds with the policy page's claim
 * of control. Keys are imported from their defining modules wherever possible
 * so the inventory cannot drift from the code that writes each entry.
 */

import { SYSTEM_STORAGE_KEY } from '@/features/personal-os/data';
import { THEME_STORAGE_KEY } from '@/lib/theme';

/** Exact keys owned by this site (one value per key). */
const OWNED_EXACT_KEYS: readonly string[] = [
  THEME_STORAGE_KEY,
  'synapsehub.workspace.v1', // guest workspace seed (src/pages/SynapseHubPage.tsx)
  SYSTEM_STORAGE_KEY,
];

/** Key prefixes owned by this site (families of per-record keys). */
const OWNED_KEY_PREFIXES: readonly string[] = [
  'mwangala.local-app.', // local-app storage records
  'mwangala.markdown.', // markdown editor drafts
  'mwangala.products.', // product catalog state
  `${SYSTEM_STORAGE_KEY}.`, // per-user system keys and `.corrupt.<ts>` backups
  'synapsehub.workspace.v1.', // per-user workspace seeds (`${key}.${userId}`)
];

/** True when this site created `key` and the reset control may remove it. */
export function isOwnedLocalKey(key: string): boolean {
  return (
    OWNED_EXACT_KEYS.includes(key) ||
    OWNED_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))
  );
}

export interface ClearLocalDataResult {
  /** Owned keys that were removed, in removal order. */
  removed: string[];
  /** Same-origin keys that were preserved because this site does not own them. */
  preserved: string[];
}

/**
 * Remove only this site's keys. Unrelated keys on the origin are counted but
 * left untouched, and the counts let the UI report exactly what happened.
 */
export function clearOwnedLocalData(
  storage: Storage = window.localStorage,
): ClearLocalDataResult {
  const removed: string[] = [];
  const preserved: string[] = [];

  for (const key of Object.keys(storage)) {
    if (isOwnedLocalKey(key)) {
      storage.removeItem(key);
      removed.push(key);
    } else {
      preserved.push(key);
    }
  }

  return { removed, preserved };
}
