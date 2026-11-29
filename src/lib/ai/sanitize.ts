import type { ClaimDraft } from "@/lib/validation/schemas";
import type { AssistantIntent, AssistantRequest, ClaimSnapshot } from "@/lib/ai/types";
import { FORM_STAGE_IDS, type FormStageId } from "@/lib/claim/stages";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";

const INTENTS: AssistantIntent[] = [
  "welcome",
  "explain",
  "describe-help",
  "follow-up-answer",
  "missing",
  "documents",
  "resume",
  "handover",
  "chat",
];

const emptySnapshot = (): ClaimSnapshot => ({
  stageId: "",
  incidentType: "",
  symptomDate: "",
  incidentDescription: "",
  medicalAssistance: "",
  treatmentCountry: "",
  treatmentProvider: "",
  treatmentDate: "",
  expenseCount: 0,
  expenseMissingDescription: false,
  documents: [],
  askedFollowUpIds: [],
});

/** Omits names, contact details and bank data. Safe for a local simulated engine. */
export function toClaimSnapshot(
  values: ClaimDraft,
  stageId: FormStageId | "track" | "",
  askedFollowUpIds: string[],
): ClaimSnapshot {
  const treatment = values.treatments[0];
  return {
    stageId,
    incidentType: values.incidentType,
    symptomDate: values.symptomDate,
    incidentDescription: values.incidentDescription,
    medicalAssistance: values.medicalAssistance,
    treatmentCountry: values.treatmentCountry,
    treatmentProvider: treatment?.providerName ?? "",
    treatmentDate: treatment?.date ?? "",
    expenseCount: values.expenses.length,
    expenseMissingDescription: values.expenses.some((item) => !item.description.trim()),
    documents: values.documents.map((item) => ({
      id: item.id,
      status: item.status,
      fileName: item.fileName ? "attached" : "",
    })),
    askedFollowUpIds,
  };
}

function asString(value: unknown, max = 2000) {
  if (typeof value !== "string") return "";
  return value.slice(0, max);
}

export function sanitizeAssistantRequest(raw: unknown): AssistantRequest {
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const locale = SUPPORTED_LOCALES.includes(data.locale as Locale)
    ? (data.locale as Locale)
    : "en";
  const intent = INTENTS.includes(data.intent as AssistantIntent)
    ? (data.intent as AssistantIntent)
    : "chat";
  const snapIn = data.snapshot && typeof data.snapshot === "object"
    ? (data.snapshot as Record<string, unknown>)
    : {};
  const stageId =
    snapIn.stageId === "track" || FORM_STAGE_IDS.includes(snapIn.stageId as FormStageId)
      ? (snapIn.stageId as ClaimSnapshot["stageId"])
      : "";
  const documents = Array.isArray(snapIn.documents)
    ? snapIn.documents.slice(0, 12).map((item) => {
        const entry = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
        return {
          id: asString(entry.id, 40),
          status: asString(entry.status, 40),
          fileName: entry.fileName ? "attached" : "",
        };
      })
    : [];
  const asked = Array.isArray(snapIn.askedFollowUpIds)
    ? snapIn.askedFollowUpIds
        .filter((item): item is string => typeof item === "string")
        .slice(0, 20)
    : [];

  return {
    locale,
    simplified: Boolean(data.simplified),
    intent,
    fieldId: asString(data.fieldId, 80) || undefined,
    userMessage: asString(data.userMessage, 2000) || undefined,
    snapshot: {
      ...emptySnapshot(),
      stageId,
      incidentType: asString(snapIn.incidentType, 80),
      symptomDate: asString(snapIn.symptomDate, 40),
      incidentDescription: asString(snapIn.incidentDescription, 2000),
      medicalAssistance: asString(snapIn.medicalAssistance, 20),
      treatmentCountry: asString(snapIn.treatmentCountry, 80),
      treatmentProvider: asString(snapIn.treatmentProvider, 120),
      treatmentDate: asString(snapIn.treatmentDate, 40),
      expenseCount: typeof snapIn.expenseCount === "number" ? snapIn.expenseCount : 0,
      expenseMissingDescription: Boolean(snapIn.expenseMissingDescription),
      documents,
      askedFollowUpIds: asked,
    },
  };
}
