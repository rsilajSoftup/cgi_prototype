import { describe, expect, it } from "vitest";

import { defaultClaimValues } from "@/lib/validation/schemas";
import {
  buildSavedClaim,
  deleteSavedClaim,
  parseSavedClaim,
  readSavedClaim,
  savedClaimSummary,
  writeSavedClaim,
  type StorageLike,
} from "./saved-claim";

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = { ...initial };
  return {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

describe("parseSavedClaim", () => {
  it("returns missing when there is no data", () => {
    expect(parseSavedClaim(null)).toEqual({ ok: false, reason: "missing" });
  });

  it("returns invalid for corrupt JSON and outdated payloads", () => {
    expect(parseSavedClaim("{")).toEqual({ ok: false, reason: "invalid" });
    expect(parseSavedClaim(JSON.stringify({ version: 99 }))).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(parseSavedClaim(JSON.stringify({ hello: true }))).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
});

describe("buildSavedClaim and summary", () => {
  it("saves incomplete answers, current step and document metadata without file contents", () => {
    const values = {
      ...defaultClaimValues,
      policyNumber: "HC-FI-1",
      firstName: "Alex",
      incidentDescription: "secret medical text",
      documents: defaultClaimValues.documents.map((item, index) =>
        index === 0
          ? { ...item, status: "available" as const, fileName: "invoice.pdf", fileType: "PDF", fileSize: 2048 }
          : item,
      ),
    };
    const saved = buildSavedClaim({
      values,
      currentStageId: "treatment",
      visitedSteps: ["insurance", "claimant", "incident", "treatment"],
      now: new Date("2026-03-04T10:00:00.000Z"),
      previousReference: undefined,
    });
    expect(saved.currentStageId).toBe("treatment");
    expect(saved.values.policyNumber).toBe("HC-FI-1");
    expect(saved.values.documents[0]?.fileName).toBe("invoice.pdf");
    expect(saved.values.documents[0]?.fileMissing).toBe(true);
    expect(saved.values.incidentDescription).toBe("secret medical text");

    const summary = savedClaimSummary(saved);
    expect(summary.reference).toMatch(/^HC-/);
    expect(summary.stepNumber).toBe(4);
    expect(summary.totalSteps).toBe(8);
    expect(summary.status).toBe("in-progress");
    expect(JSON.stringify(summary)).not.toContain("Alex");
    expect(JSON.stringify(summary)).not.toContain("secret");
    expect(JSON.stringify(summary)).not.toContain("invoice.pdf");
  });

  it("keeps an existing reference when saving again", () => {
    const first = buildSavedClaim({
      values: defaultClaimValues,
      currentStageId: "insurance",
      visitedSteps: ["insurance"],
      now: new Date("2026-01-01T00:00:00.000Z"),
    });
    const second = buildSavedClaim({
      values: { ...defaultClaimValues, city: "Tampere" },
      currentStageId: "claimant",
      visitedSteps: ["insurance", "claimant"],
      now: new Date("2026-01-02T00:00:00.000Z"),
      previousReference: first.reference,
    });
    expect(second.reference).toBe(first.reference);
    expect(second.values.city).toBe("Tampere");
  });
});

describe("storage helpers", () => {
  it("writes, reads and deletes a saved claim", () => {
    const storage = memoryStorage();
    const saved = buildSavedClaim({
      values: { ...defaultClaimValues, policyNumber: "P-1" },
      currentStageId: "insurance",
      visitedSteps: ["insurance"],
      now: new Date("2026-05-01T12:00:00.000Z"),
    });
    writeSavedClaim(storage, saved);
    const loaded = readSavedClaim(storage);
    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      expect(loaded.claim.values.policyNumber).toBe("P-1");
    }
    deleteSavedClaim(storage);
    expect(readSavedClaim(storage)).toEqual({ ok: false, reason: "missing" });
  });

  it("does not pretend invalid storage is an empty new claim", () => {
    const storage = memoryStorage({ "health-claim-saved-v1": "not-json" });
    expect(readSavedClaim(storage)).toEqual({ ok: false, reason: "invalid" });
  });
});
