import { describe, expect, it } from "vitest";

import { generateAssistantResponse } from "@/lib/ai/engine";
import { isDisallowedAssistantTopic } from "@/lib/ai/limits";
import { canUseAssistant } from "@/lib/ai/opt-out";
import { sanitizeAssistantRequest, toClaimSnapshot } from "@/lib/ai/sanitize";
import { defaultClaimValues } from "@/lib/validation/schemas";

describe("AI opt-out", () => {
  it("does not send assistant requests when AI is disabled", () => {
    expect(canUseAssistant(false)).toBe(false);
    expect(canUseAssistant(true)).toBe(true);
  });
});

describe("AI limits", () => {
  it("refuses diagnosis, cover decisions, payouts and fraud assessment", () => {
    expect(isDisallowedAssistantTopic("Can you diagnose this illness?")).toBe(true);
    expect(isDisallowedAssistantTopic("Will this be covered?")).toBe(true);
    expect(isDisallowedAssistantTopic("How much will I get?")).toBe(true);
    expect(isDisallowedAssistantTopic("Is this fraud?")).toBe(true);
    expect(isDisallowedAssistantTopic("Explain the policy number field")).toBe(false);

    const response = generateAssistantResponse({
      locale: "en",
      simplified: false,
      intent: "chat",
      userMessage: "Please diagnose my symptoms",
      snapshot: toClaimSnapshot(defaultClaimValues, "incident", []),
    });
    expect(response.source).toBe("simulated");
    expect(response.text.toLowerCase()).toContain("cannot diagnose");
    expect(response.text.toLowerCase()).not.toContain("you have influenza");
  });
});

describe("assistant snapshot sanitisation", () => {
  it("omits names, bank details and real filenames", () => {
    const snapshot = toClaimSnapshot(
      {
        ...defaultClaimValues,
        firstName: "Alex",
        lastName: "Example",
        iban: "FI2112345600000785",
        email: "alex@example.com",
        incidentDescription: "Fever on Monday",
        documents: defaultClaimValues.documents.map((item, index) =>
          index === 0 ? { ...item, fileName: "invoice.pdf", status: "available" } : item,
        ),
      },
      "insurance",
      [],
    );
    expect(JSON.stringify(snapshot)).not.toContain("Alex");
    expect(JSON.stringify(snapshot)).not.toContain("FI2112345600000785");
    expect(JSON.stringify(snapshot)).not.toContain("alex@example.com");
    expect(JSON.stringify(snapshot)).not.toContain("invoice.pdf");
    expect(snapshot.documents[0]?.fileName).toBe("attached");
    expect(snapshot.incidentDescription).toBe("Fever on Monday");
  });

  it("drops unknown request fields and extra personal data", () => {
    const cleaned = sanitizeAssistantRequest({
      locale: "sv",
      simplified: true,
      intent: "chat",
      apiKey: "secret-key",
      userMessage: "Explain documents",
      snapshot: {
        stageId: "documents",
        iban: "FI2112345600000785",
        firstName: "Alex",
        documents: [{ id: "invoice", status: "available", fileName: "secret.pdf" }],
      },
    });
    expect(cleaned.locale).toBe("sv");
    expect(JSON.stringify(cleaned)).not.toContain("secret-key");
    expect(JSON.stringify(cleaned)).not.toContain("FI2112345600000785");
    expect(JSON.stringify(cleaned)).not.toContain("secret.pdf");
    expect(cleaned.snapshot.documents[0]?.fileName).toBe("attached");
  });
});
