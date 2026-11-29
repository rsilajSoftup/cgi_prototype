import { describe, expect, it } from "vitest";

import { defaultClaimValues } from "@/lib/validation/schemas";
import {
  buildSavedClaim,
  writeSavedClaim,
  readSavedClaim,
  type StorageLike,
} from "@/lib/claim/saved-claim";
import {
  buildHandoverFacts,
  canConfirmHandover,
  confirmHandover,
  emptyHandover,
  parseHandover,
  snapshotSuggestions,
} from "./handover";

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

describe("handover creation", () => {
  it("builds a summary from an incomplete claim without rewriting answers", () => {
    const values = {
      ...defaultClaimValues,
      policyNumber: "HC-FI-HELP-1",
      firstName: "Alex",
      incidentDescription: "Fever started on Monday.",
      iban: "FI2112345600000785",
    };
    const facts = buildHandoverFacts(values, "incident");
    expect(facts.currentStageId).toBe("incident");
    expect(facts.stepNumber).toBe(3);
    expect(facts.totalSteps).toBe(8);
    expect(facts.incompleteStageIds).toContain("insurance");
    expect(facts.incompleteStageIds).toContain("claimant");
    expect(facts.userFacts.find((item) => item.id === "policyNumber")?.value).toBe("HC-FI-HELP-1");
    expect(facts.userFacts.find((item) => item.id === "incidentDescription")?.value).toBe(
      "Fever started on Monday.",
    );
    expect(facts.userFacts.some((item) => item.value.includes("FI2112345600000785"))).toBe(false);
    expect(facts.bankDetailsProvided).toBe(true);
  });

  it("does not treat AI suggestion text as confirmed user information", () => {
    const values = {
      ...defaultClaimValues,
      incidentDescription: "I visited a clinic.",
    };
    const facts = buildHandoverFacts(values, "insurance");
    const suggestions = snapshotSuggestions([
      { id: "s1", status: "pending", text: "Consider adding the clinic name." },
    ]);
    expect(facts.userFacts.find((item) => item.id === "incidentDescription")?.value).toBe(
      "I visited a clinic.",
    );
    expect(suggestions[0]?.source).toBe("ai");
    expect(suggestions[0]?.text).not.toBe(
      facts.userFacts.find((item) => item.id === "incidentDescription")?.value,
    );
  });
});

describe("handover confirmation", () => {
  it("requires a reason before confirming", () => {
    const draft = emptyHandover("documents");
    expect(canConfirmHandover(draft)).toBe(false);
    expect(confirmHandover(draft).ok).toBe(false);
  });

  it("creates a fictional reference and keeps the draft details", () => {
    const draft = {
      ...emptyHandover("treatment"),
      reason: "documents" as const,
      message: "I cannot find the invoice.",
      unclearFieldIds: ["policyNumber"],
      suggestions: snapshotSuggestions([{ id: "s1", status: "rejected", text: "AI text" }]),
    };
    const result = confirmHandover(draft, new Date("2026-03-04T10:00:00.000Z"));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request.status).toBe("requested");
    expect(result.request.reference).toMatch(/^HA-2026-\d{5}$/);
    expect(result.request.requestedAt).toBe("2026-03-04T10:00:00.000Z");
    expect(result.request.message).toBe("I cannot find the invoice.");
    expect(result.request.currentStageId).toBe("treatment");
    expect(result.request.unclearFieldIds).toEqual(["policyNumber"]);
  });
});

describe("handover persistence and return", () => {
  it("saves and restores a confirmed handover with the claim", () => {
    const storage = memoryStorage();
    const handover = confirmHandover({
      ...emptyHandover("expenses"),
      reason: "speakToPerson",
    });
    if (!handover.ok) throw new Error("expected confirm");
    const saved = buildSavedClaim({
      values: { ...defaultClaimValues, policyNumber: "P-9" },
      currentStageId: "expenses",
      visitedSteps: ["insurance", "claimant", "incident", "treatment", "expenses"],
      unclearFieldIds: ["iban"],
      handover: handover.request,
    });
    writeSavedClaim(storage, saved);
    const loaded = readSavedClaim(storage);
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.claim.values.policyNumber).toBe("P-9");
    expect(loaded.claim.currentStageId).toBe("expenses");
    expect(loaded.claim.unclearFieldIds).toEqual(["iban"]);
    expect(loaded.claim.handover?.status).toBe("requested");
    expect(loaded.claim.handover?.reference).toBe(handover.request.reference);
  });

  it("rejects invalid handover payloads instead of inventing a request", () => {
    expect(parseHandover(null)).toBeNull();
    expect(parseHandover({ version: 99, status: "requested" })).toBeNull();
    expect(
      parseHandover({
        version: 1,
        status: "requested",
        reason: "documents",
        currentStageId: "insurance",
      }),
    ).toBeNull();
  });
});
