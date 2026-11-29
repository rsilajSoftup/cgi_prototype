import { describe, expect, it } from "vitest";

import { SAVED_CLAIM_KEY } from "@/lib/claim/saved-claim";
import { CLAIM_SESSION_KEY } from "@/lib/claim/storage-keys";
import { PREFERENCES_STORAGE_KEY } from "@/lib/preferences/defaults";
import { claimDataPresent, clearClaimData } from "./clear-claim-data";

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
    removeItem: (key: string) => {
      delete data[key];
    },
  };
}

describe("clearClaimData", () => {
  it("removes saved claim and session draft but keeps accessibility preferences", () => {
    const local = memory({
      [SAVED_CLAIM_KEY]: JSON.stringify({ handover: { status: "requested" } }),
      [PREFERENCES_STORAGE_KEY]: JSON.stringify({ locale: "fi", aiEnabled: false }),
    });
    const session = memory({
      [CLAIM_SESSION_KEY]: JSON.stringify({ submission: { reference: "HC-1" } }),
    });

    expect(claimDataPresent(local, session)).toEqual({
      savedClaim: true,
      sessionDraft: true,
      preferences: true,
    });

    clearClaimData(local, session);

    expect(local.getItem(SAVED_CLAIM_KEY)).toBeNull();
    expect(session.getItem(CLAIM_SESSION_KEY)).toBeNull();
    expect(local.getItem(PREFERENCES_STORAGE_KEY)).toContain("fi");
  });
});
