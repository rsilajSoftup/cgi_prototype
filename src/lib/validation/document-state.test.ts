import { describe, expect, it } from "vitest";

import { mergeDocumentState } from "./schemas";

describe("mergeDocumentState", () => {
  it("fills new fields when restoring an older draft", () => {
    const merged = mergeDocumentState([
      { id: "invoice", status: "later", fileName: "bill.pdf" },
    ]);
    const invoice = merged.find((item) => item.id === "invoice");
    expect(invoice?.status).toBe("later");
    expect(invoice?.fileName).toBe("bill.pdf");
    expect(invoice?.fileType).toBe("");
    expect(invoice?.unavailableNote).toBe("");
    expect(merged).toHaveLength(5);
    expect(merged.every((item) => item.id)).toBe(true);
  });

  it("keeps notApplicable and unavailable notes", () => {
    const merged = mergeDocumentState([
      {
        id: "prescription",
        status: "notApplicable",
        fileName: "",
        fileType: "",
        fileSize: 0,
        unavailableNote: "",
      },
      {
        id: "report",
        status: "unavailable",
        unavailableNote: "The clinic did not issue a statement.",
      },
    ]);
    expect(merged.find((item) => item.id === "prescription")?.status).toBe("notApplicable");
    expect(merged.find((item) => item.id === "report")?.unavailableNote).toContain("clinic");
  });
});
