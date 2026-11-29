import { FORM_STAGE_IDS, FORM_STAGES, type FormStageId } from "@/lib/claim/stages";
import { createClaimReference } from "@/lib/claim/reference";
import { parseHandover, type HandoverRequest } from "@/lib/handover/handover";
import {
  defaultClaimValues,
  mergeDocumentState,
  type ClaimDraft,
  type DocumentEntry,
} from "@/lib/validation/schemas";

export const SAVED_CLAIM_KEY = "health-claim-saved-v1";
export const SAVED_CLAIM_VERSION = 1;

export type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

export type SavedClaim = {
  version: number;
  reference: string;
  savedAt: string;
  currentStageId: FormStageId;
  visitedSteps: string[];
  values: ClaimDraft;
  status: "in-progress";
  unclearFieldIds: string[];
  handover: HandoverRequest | null;
};

export type SavedClaimSummary = {
  reference: string;
  savedAt: string;
  currentStageId: FormStageId;
  stepNumber: number;
  totalSteps: number;
  status: "in-progress";
  assistanceRequested: boolean;
  handoverReference?: string;
};

export type ParseSavedClaimResult =
  | { ok: true; claim: SavedClaim }
  | { ok: false; reason: "missing" | "invalid" };

function isFormStageId(value: unknown): value is FormStageId {
  return typeof value === "string" && FORM_STAGE_IDS.includes(value as FormStageId);
}

export function prepareDocumentsForSave(documents: ClaimDraft["documents"]): DocumentEntry[] {
  return mergeDocumentState(documents).map((item) => ({
    ...item,
    fileMissing: Boolean(item.fileName),
  }));
}

export function buildSavedClaim(input: {
  values: ClaimDraft;
  currentStageId: FormStageId;
  visitedSteps: string[];
  now?: Date;
  previousReference?: string;
  unclearFieldIds?: string[];
  handover?: HandoverRequest | null;
}): SavedClaim {
  const stageId = isFormStageId(input.currentStageId) ? input.currentStageId : "insurance";
  return {
    version: SAVED_CLAIM_VERSION,
    reference: input.previousReference?.trim() || createClaimReference(),
    savedAt: (input.now ?? new Date()).toISOString(),
    currentStageId: stageId,
    visitedSteps: input.visitedSteps.length ? input.visitedSteps : ["insurance"],
    values: {
      ...defaultClaimValues,
      ...input.values,
      documents: prepareDocumentsForSave(input.values.documents),
    },
    status: "in-progress",
    unclearFieldIds: (input.unclearFieldIds ?? []).filter((item) => typeof item === "string"),
    handover: parseHandover(input.handover),
  };
}

export function parseSavedClaim(raw: string | null): ParseSavedClaimResult {
  if (!raw) return { ok: false, reason: "missing" };
  try {
    const data = JSON.parse(raw) as Partial<SavedClaim>;
    if (data.version !== SAVED_CLAIM_VERSION) return { ok: false, reason: "invalid" };
    if (typeof data.reference !== "string" || !data.reference.trim()) {
      return { ok: false, reason: "invalid" };
    }
    if (typeof data.savedAt !== "string" || Number.isNaN(Date.parse(data.savedAt))) {
      return { ok: false, reason: "invalid" };
    }
    if (!isFormStageId(data.currentStageId)) return { ok: false, reason: "invalid" };
    if (!data.values || typeof data.values !== "object") return { ok: false, reason: "invalid" };
    const visited = Array.isArray(data.visitedSteps)
      ? data.visitedSteps.filter((item): item is string => typeof item === "string")
      : ["insurance"];
    const unclear = Array.isArray(data.unclearFieldIds)
      ? data.unclearFieldIds.filter((item): item is string => typeof item === "string")
      : [];
    return {
      ok: true,
      claim: {
        version: SAVED_CLAIM_VERSION,
        reference: data.reference.trim(),
        savedAt: data.savedAt,
        currentStageId: data.currentStageId,
        visitedSteps: visited.length ? visited : ["insurance"],
        values: {
          ...defaultClaimValues,
          ...data.values,
          documents: mergeDocumentState(data.values.documents).map((item) => ({
            ...item,
            fileMissing: Boolean(item.fileName) || Boolean(item.fileMissing),
          })),
        },
        status: "in-progress",
        unclearFieldIds: unclear,
        handover: parseHandover(data.handover),
      },
    };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export function savedClaimSummary(claim: SavedClaim): SavedClaimSummary {
  const index = FORM_STAGES.findIndex((stage) => stage.id === claim.currentStageId);
  return {
    reference: claim.reference,
    savedAt: claim.savedAt,
    currentStageId: claim.currentStageId,
    stepNumber: index >= 0 ? index + 1 : 1,
    totalSteps: FORM_STAGES.length,
    status: "in-progress",
    assistanceRequested: claim.handover?.status === "requested",
    handoverReference: claim.handover?.reference,
  };
}

export function readSavedClaim(storage: StorageLike): ParseSavedClaimResult {
  try {
    return parseSavedClaim(storage.getItem(SAVED_CLAIM_KEY));
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

export function writeSavedClaim(storage: StorageLike, claim: SavedClaim) {
  storage.setItem(SAVED_CLAIM_KEY, JSON.stringify(claim));
}

export function deleteSavedClaim(storage: StorageLike) {
  storage.removeItem(SAVED_CLAIM_KEY);
}

export function browserClaimStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
