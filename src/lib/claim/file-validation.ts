export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

const EXTENSIONS = ["pdf", "jpg", "jpeg", "png"] as const;

const MIME_TO_KIND: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPEG",
  "image/png": "PNG",
};

export type FileValidationError = "unsupported-type" | "too-large";

export type FileValidationResult =
  | { ok: true }
  | { ok: false; error: FileValidationError };

function extension(name: string) {
  const match = name.trim().toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? "";
}

export function documentFileKind(name: string, type: string) {
  const mimeKind = MIME_TO_KIND[type.toLowerCase()];
  if (mimeKind) return mimeKind;
  const ext = extension(name);
  if (ext === "pdf") return "PDF";
  if (ext === "jpg" || ext === "jpeg") return "JPEG";
  if (ext === "png") return "PNG";
  return ext.toUpperCase() || "FILE";
}

export function validateDocumentFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  if (file.size > MAX_DOCUMENT_BYTES) {
    return { ok: false, error: "too-large" };
  }

  const ext = extension(file.name);
  const mimeOk = Boolean(MIME_TO_KIND[file.type.toLowerCase()]);
  const extOk = (EXTENSIONS as readonly string[]).includes(ext);
  if (!mimeOk && !extOk) {
    return { ok: false, error: "unsupported-type" };
  }

  return { ok: true };
}

export function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
