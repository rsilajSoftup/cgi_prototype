import { FORM_STAGE_IDS, FORM_STAGES, type FormStageId } from "@/lib/claim/stages";
import { stepSchemas, type ClaimDraft } from "@/lib/validation/schemas";
import type { AssistantSuggestion } from "@/lib/ai/types";

export const HANDOVER_VERSION = 1;

export const ASSISTANCE_REASONS = [
  "understandQuestion",
  "documents",
  "difficultyForm",
  "speakToPerson",
  "other",
] as const;

export type AssistanceReason = (typeof ASSISTANCE_REASONS)[number];

export type HandoverSuggestionNote = {
  id: string;
  status: "pending" | "accepted" | "rejected" | "edited";
  text: string;
  source: "ai";
};

export type HandoverRequest = {
  version: number;
  status: "draft" | "requested";
  reference?: string;
  requestedAt?: string;
  reason: AssistanceReason | "";
  message: string;
  helperNotes: string;
  currentStageId: FormStageId;
  unclearFieldIds: string[];
  suggestions: HandoverSuggestionNote[];
};

export type HandoverFact = {
  id: string;
  source: "user" | "status";
  provided: boolean;
  /** Raw user value, or empty. Never used for AI text. */
  value: string;
};

export type HandoverDocumentFact = {
  id: string;
  status: string;
  fileName: string;
  fileMissing: boolean;
};

export type HandoverFacts = {
  currentStageId: FormStageId;
  stepNumber: number;
  totalSteps: number;
  incompleteStageIds: FormStageId[];
  userFacts: HandoverFact[];
  documents: HandoverDocumentFact[];
  bankDetailsProvided: boolean;
};

function isFormStageId(value: unknown): value is FormStageId {
  return typeof value === "string" && FORM_STAGE_IDS.includes(value as FormStageId);
}

export function isAssistanceReason(value: unknown): value is AssistanceReason {
  return typeof value === "string" && ASSISTANCE_REASONS.includes(value as AssistanceReason);
}

export function createHandoverReference(date = new Date()) {
  const year = date.getFullYear();
  const serial = String(Math.floor(10000 + Math.random() * 90000));
  return `HA-${year}-${serial}`;
}

export function emptyHandover(stageId: FormStageId = "insurance"): HandoverRequest {
  return {
    version: HANDOVER_VERSION,
    status: "draft",
    reason: "",
    message: "",
    helperNotes: "",
    currentStageId: isFormStageId(stageId) ? stageId : "insurance",
    unclearFieldIds: [],
    suggestions: [],
  };
}

export function snapshotSuggestions(
  suggestions: Pick<AssistantSuggestion, "id" | "status" | "text">[],
): HandoverSuggestionNote[] {
  return suggestions.map((item) => ({
    id: item.id,
    status: item.status,
    text: item.text,
    source: "ai" as const,
  }));
}

export function incompleteStageIds(values: ClaimDraft): FormStageId[] {
  return FORM_STAGE_IDS.filter((id) => {
    if (id === "review") return false;
    return !stepSchemas[id].safeParse(values).success;
  });
}

export function buildHandoverFacts(
  values: ClaimDraft,
  currentStageId: FormStageId,
): HandoverFacts {
  const stage = isFormStageId(currentStageId) ? currentStageId : "insurance";
  const index = FORM_STAGES.findIndex((item) => item.id === stage);
  const treatment = values.treatments[0];
  const userFacts: HandoverFact[] = [
    fact("policyNumber", values.policyNumber),
    fact("insuranceType", values.insuranceType),
    fact("claimDate", values.claimDate),
    fact("incidentDate", values.incidentDate),
    fact("treatmentCountry", values.treatmentCountry),
    fact("firstName", values.firstName),
    fact("lastName", values.lastName),
    fact("email", values.email),
    fact("phone", values.phone),
    fact("incidentType", values.incidentType),
    fact("symptomDate", values.symptomDate),
    fact("incidentDescription", values.incidentDescription),
    fact("medicalAssistance", values.medicalAssistance),
    fact("treatmentProvider", treatment?.providerName ?? ""),
    fact("treatmentDate", treatment?.date ?? ""),
    fact("expenseCount", values.expenses.some((item) => item.description || item.amount) ? String(values.expenses.length) : ""),
  ];

  return {
    currentStageId: stage,
    stepNumber: index >= 0 ? index + 1 : 1,
    totalSteps: FORM_STAGES.length,
    incompleteStageIds: incompleteStageIds(values),
    userFacts,
    documents: values.documents.map((item) => ({
      id: item.id,
      status: item.status || "",
      fileName: item.fileName || "",
      fileMissing: Boolean(item.fileMissing),
    })),
    bankDetailsProvided: Boolean(values.iban.trim() || values.accountHolder.trim()),
  };
}

function fact(id: string, value: string): HandoverFact {
  const trimmed = value.trim();
  return { id, source: "user", provided: Boolean(trimmed), value: trimmed };
}

export function canConfirmHandover(draft: HandoverRequest): boolean {
  return isAssistanceReason(draft.reason);
}

export function confirmHandover(
  draft: HandoverRequest,
  now = new Date(),
): { ok: true; request: HandoverRequest } | { ok: false; reason: "missing-reason" } {
  if (!canConfirmHandover(draft)) {
    return { ok: false, reason: "missing-reason" };
  }
  return {
    ok: true,
    request: {
      ...draft,
      version: HANDOVER_VERSION,
      status: "requested",
      reference: draft.reference?.trim() || createHandoverReference(now),
      requestedAt: draft.requestedAt || now.toISOString(),
      reason: draft.reason,
    },
  };
}

export function parseHandover(raw: unknown): HandoverRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<HandoverRequest>;
  if (data.version !== HANDOVER_VERSION) return null;
  if (data.status !== "draft" && data.status !== "requested") return null;
  if (data.reason !== "" && !isAssistanceReason(data.reason)) return null;
  if (!isFormStageId(data.currentStageId)) return null;
  const unclear = Array.isArray(data.unclearFieldIds)
    ? data.unclearFieldIds.filter((item): item is string => typeof item === "string")
    : [];
  const suggestions = Array.isArray(data.suggestions)
    ? data.suggestions
        .filter((item): item is HandoverSuggestionNote => {
          return (
            Boolean(item) &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.text === "string" &&
            item.source === "ai" &&
            (item.status === "pending" ||
              item.status === "accepted" ||
              item.status === "rejected" ||
              item.status === "edited")
          );
        })
        .map((item) => ({ ...item, source: "ai" as const }))
    : [];
  if (data.status === "requested") {
    if (typeof data.reference !== "string" || !data.reference.trim()) return null;
    if (typeof data.requestedAt !== "string" || Number.isNaN(Date.parse(data.requestedAt))) {
      return null;
    }
  }
  return {
    version: HANDOVER_VERSION,
    status: data.status,
    reference: typeof data.reference === "string" ? data.reference : undefined,
    requestedAt: typeof data.requestedAt === "string" ? data.requestedAt : undefined,
    reason: data.reason ?? "",
    message: typeof data.message === "string" ? data.message : "",
    helperNotes: typeof data.helperNotes === "string" ? data.helperNotes : "",
    currentStageId: data.currentStageId,
    unclearFieldIds: unclear,
    suggestions,
  };
}
