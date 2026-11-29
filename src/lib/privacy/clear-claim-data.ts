import { SAVED_CLAIM_KEY, type StorageLike } from "@/lib/claim/saved-claim";
import { CLAIM_SESSION_KEY } from "@/lib/claim/storage-keys";
import { PREFERENCES_STORAGE_KEY } from "@/lib/preferences/defaults";

export const CLAIM_DATA_KEYS = [SAVED_CLAIM_KEY, CLAIM_SESSION_KEY] as const;

export function clearClaimData(local: StorageLike, session: StorageLike) {
  for (const key of CLAIM_DATA_KEYS) {
    local.removeItem(key);
    session.removeItem(key);
  }
}

export function claimDataPresent(local: StorageLike, session: StorageLike) {
  return {
    savedClaim: Boolean(local.getItem(SAVED_CLAIM_KEY)),
    sessionDraft: Boolean(session.getItem(CLAIM_SESSION_KEY)),
    preferences: Boolean(local.getItem(PREFERENCES_STORAGE_KEY)),
  };
}

export function preferencesUntouchedAfterClear(
  local: StorageLike,
  session: StorageLike,
  previousPreferences: string | null,
) {
  clearClaimData(local, session);
  return local.getItem(PREFERENCES_STORAGE_KEY) === previousPreferences;
}
