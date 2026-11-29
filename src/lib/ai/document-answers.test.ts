import { describe, expect, it } from "vitest";

import { answerDocumentQuestion, documentQuestionTopic } from "./document-answers";

describe("documentQuestionTopic", () => {
  it("recognises common document questions in EN, FI and SV", () => {
    expect(documentQuestionTopic("Why do I need this document?")).toBe("why");
    expect(documentQuestionTopic("What is a medical certificate?")).toBe("certificate");
    expect(documentQuestionTopic("Mitä on lääkärintodistus?")).toBe("certificate");
    expect(documentQuestionTopic("What can I do if I don't have this receipt?")).toBe(
      "missing-receipt",
    );
    expect(documentQuestionTopic("Can I add this document later?")).toBe("add-later");
    expect(documentQuestionTopic("Kan jag lägga till det senare?")).toBe("add-later");
    expect(documentQuestionTopic("What information should I check before uploading?")).toBe(
      "upload-check",
    );
  });
});

describe("answerDocumentQuestion", () => {
  it("answers in the selected language and does not claim a legal requirement", () => {
    const en = answerDocumentQuestion("en", "Why do I need this document?", false);
    expect(en.toLowerCase()).toContain("policy");
    expect(en.toLowerCase()).not.toContain("legally required");
    expect(en.toLowerCase()).not.toContain("verified");

    const fi = answerDocumentQuestion("fi", "Miksi tarvitsen tämän liitteen?", false);
    expect(fi.toLowerCase()).toMatch(/vakuutus|tilante/);

    const sv = answerDocumentQuestion("sv", "Varför behöver jag det här dokumentet?", false);
    expect(sv.toLowerCase()).toMatch(/försäkring|situation/);
  });

  it("explains add-later and missing receipts without blocking the claim", () => {
    const later = answerDocumentQuestion("en", "Can I add this later?", false);
    expect(later.toLowerCase()).toContain("later");
    expect(later.toLowerCase()).toContain("continue");

    const missing = answerDocumentQuestion("en", "I don't have this receipt", false);
    expect(missing.toLowerCase()).toMatch(/unavailable|later/);
  });

  it("shortens answers when simplified layout is on", () => {
    const full = answerDocumentQuestion("en", "What should I check before uploading?", false);
    const short = answerDocumentQuestion("en", "What should I check before uploading?", true);
    expect(short.length).toBeLessThan(full.length);
  });
});
