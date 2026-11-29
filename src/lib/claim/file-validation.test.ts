import { describe, expect, it } from "vitest";

import {
  documentFileKind,
  formatFileSize,
  MAX_DOCUMENT_BYTES,
  validateDocumentFile,
} from "./file-validation";

describe("validateDocumentFile", () => {
  it("accepts PDF, JPEG and PNG files within the size limit", () => {
    expect(
      validateDocumentFile({ name: "invoice.pdf", type: "application/pdf", size: 1200 }),
    ).toEqual({ ok: true });
    expect(
      validateDocumentFile({ name: "scan.JPG", type: "image/jpeg", size: 2048 }),
    ).toEqual({ ok: true });
    expect(
      validateDocumentFile({ name: "photo.png", type: "image/png", size: 4096 }),
    ).toEqual({ ok: true });
  });

  it("accepts a jpeg by extension when the browser omits a mime type", () => {
    expect(validateDocumentFile({ name: "clinic.jpg", type: "", size: 800 })).toEqual({
      ok: true,
    });
  });

  it("rejects unsupported types", () => {
    expect(
      validateDocumentFile({ name: "notes.docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: 100 }),
    ).toEqual({ ok: false, error: "unsupported-type" });
    expect(validateDocumentFile({ name: "virus.exe", type: "", size: 100 })).toEqual({
      ok: false,
      error: "unsupported-type",
    });
  });

  it("rejects files over the size limit", () => {
    expect(
      validateDocumentFile({
        name: "huge.pdf",
        type: "application/pdf",
        size: MAX_DOCUMENT_BYTES + 1,
      }),
    ).toEqual({ ok: false, error: "too-large" });
  });
});

describe("documentFileKind", () => {
  it("returns a short type label from name or mime", () => {
    expect(documentFileKind("a.pdf", "application/pdf")).toBe("PDF");
    expect(documentFileKind("a.jpeg", "")).toBe("JPEG");
    expect(documentFileKind("a.png", "image/png")).toBe("PNG");
  });
});

describe("formatFileSize", () => {
  it("formats bytes as KB or MB", () => {
    expect(formatFileSize(512)).toBe("1 KB");
    expect(formatFileSize(2048)).toBe("2 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.0 MB");
  });
});
