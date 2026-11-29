import type { Locale } from "@/lib/i18n/config";
import { ta, type AppKey } from "@/lib/i18n/app";

export const INSURANCE_TYPES = [
  { value: "health", label: "Health insurance" },
  { value: "travel", label: "Travel insurance" },
  { value: "accident", label: "Accident insurance" },
  { value: "other", label: "Other" },
] as const;

export const RELATIONSHIPS = [
  { value: "self", label: "I am the insured person" },
  { value: "child", label: "The insured person is my child" },
  { value: "spouse", label: "The insured person is my spouse or partner" },
  { value: "other", label: "Another relationship" },
] as const;

export const INCIDENT_TYPES = [
  { value: "illness", label: "Illness" },
  { value: "accident", label: "Accident or injury" },
  { value: "other", label: "Other medical incident" },
] as const;

export const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export const TREATMENT_TYPES = [
  { value: "consultation", label: "Doctor consultation" },
  { value: "examination", label: "Examination or tests" },
  { value: "treatment", label: "Treatment or procedure" },
  { value: "medication", label: "Medication" },
  { value: "other", label: "Other" },
] as const;

export const TREATMENT_URGENCY = [
  { value: "emergency", label: "Emergency" },
  { value: "planned", label: "Planned" },
] as const;

export const EXPENSE_TYPES = [
  { value: "consultation", label: "Consultation" },
  { value: "examination", label: "Examination" },
  { value: "treatment", label: "Treatment" },
  { value: "medication", label: "Medication" },
  { value: "other", label: "Other" },
] as const;

export const CURRENCIES = [
  { value: "EUR", label: "EUR — euro" },
  { value: "SEK", label: "SEK — Swedish krona" },
  { value: "USD", label: "USD — US dollar" },
  { value: "GBP", label: "GBP — pound sterling" },
] as const;

export const DOCUMENT_TYPES = [
  {
    id: "invoice",
    role: "requested",
    label: "Medical invoice or receipt",
    hint: "An itemised bill from the clinic, hospital or pharmacy.",
  },
  {
    id: "report",
    role: "optional",
    label: "Medical report or certificate",
    hint: "Include this if you have a doctor's statement for this incident.",
  },
  {
    id: "prescription",
    role: "optional",
    label: "Prescription or medication receipt",
    hint: "Include this if medicines are part of the claim.",
  },
  {
    id: "payment",
    role: "requested",
    label: "Proof of payment",
    hint: "A receipt or bank statement showing that an expense was paid.",
  },
  {
    id: "other",
    role: "optional",
    label: "Other supporting document",
    hint: "Any other file that helps explain the claim.",
  },
] as const;

export const DOCUMENT_STATUSES = [
  { value: "available", label: "I have this document" },
  { value: "later", label: "I will add it later" },
  { value: "unavailable", label: "I do not have this document" },
  { value: "notApplicable", label: "Not applicable" },
] as const;

export function optionLabel<T extends { value: string; label: string }>(
  options: readonly T[],
  value: string,
) {
  return options.find((option) => option.value === value)?.label ?? value;
}

function mapOptions(
  locale: Locale,
  items: readonly { value: string }[],
  labels: Record<string, AppKey>,
) {
  return items.map((item) => ({
    value: item.value,
    label: ta(locale, labels[item.value] ?? "optOther"),
  }));
}

export function insuranceTypeOptions(locale: Locale) {
  return mapOptions(locale, INSURANCE_TYPES, {
    health: "optHealth",
    travel: "optTravel",
    accident: "optAccident",
    other: "optOther",
  });
}

export function relationshipOptions(locale: Locale) {
  return mapOptions(locale, RELATIONSHIPS, {
    self: "optSelf",
    child: "optChild",
    spouse: "optSpouse",
    other: "optRelOther",
  });
}

export function incidentTypeOptions(locale: Locale) {
  return mapOptions(locale, INCIDENT_TYPES, {
    illness: "optIllness",
    accident: "optAccidentInjury",
    other: "optOtherIncident",
  });
}

export function yesNoOptions(locale: Locale) {
  return [
    { value: "yes", label: ta(locale, "yes") },
    { value: "no", label: ta(locale, "no") },
  ];
}

export function treatmentTypeOptions(locale: Locale) {
  return mapOptions(locale, TREATMENT_TYPES, {
    consultation: "optConsultation",
    examination: "optExamination",
    treatment: "optProcedure",
    medication: "optMedication",
    other: "optOther",
  });
}

export function treatmentUrgencyOptions(locale: Locale) {
  return mapOptions(locale, TREATMENT_URGENCY, {
    emergency: "optEmergency",
    planned: "optPlanned",
  });
}

export function expenseTypeOptions(locale: Locale) {
  return mapOptions(locale, EXPENSE_TYPES, {
    consultation: "optExpConsultation",
    examination: "optExpExamination",
    treatment: "optExpTreatment",
    medication: "optMedication",
    other: "optOther",
  });
}

export function currencyOptions(locale: Locale) {
  return mapOptions(locale, CURRENCIES, {
    EUR: "optEur",
    SEK: "optSek",
    USD: "optUsd",
    GBP: "optGbp",
  });
}

export function documentTypeCopy(locale: Locale, id: string) {
  const keys: Record<
    string,
    { label: AppKey; hint: AppKey; purpose: AppKey; why: AppKey; role: "requested" | "optional" }
  > = {
    invoice: {
      label: "docInvoice",
      hint: "docInvoiceHint",
      purpose: "docInvoicePurpose",
      why: "docInvoiceWhy",
      role: "requested",
    },
    report: {
      label: "docReport",
      hint: "docReportHint",
      purpose: "docReportPurpose",
      why: "docReportWhy",
      role: "optional",
    },
    prescription: {
      label: "docPrescription",
      hint: "docPrescriptionHint",
      purpose: "docPrescriptionPurpose",
      why: "docPrescriptionWhy",
      role: "optional",
    },
    payment: {
      label: "docPayment",
      hint: "docPaymentHint",
      purpose: "docPaymentPurpose",
      why: "docPaymentWhy",
      role: "requested",
    },
    other: {
      label: "docOther",
      hint: "docOtherHint",
      purpose: "docOtherPurpose",
      why: "docOtherWhy",
      role: "optional",
    },
  };
  const entry = keys[id] ?? keys.other;
  return {
    label: ta(locale, entry.label),
    hint: ta(locale, entry.hint),
    purpose: ta(locale, entry.purpose),
    why: ta(locale, entry.why),
    role: entry.role,
    roleLabel: ta(locale, entry.role === "requested" ? "docRoleRequested" : "docRoleOptional"),
  };
}

export function documentStatusOptions(locale: Locale) {
  return [
    { value: "available", label: ta(locale, "docAvailable") },
    { value: "later", label: ta(locale, "docLater") },
    { value: "unavailable", label: ta(locale, "docUnavailable") },
    { value: "notApplicable", label: ta(locale, "docNotApplicable") },
  ];
}

export function localizedOptionLabel(
  locale: Locale,
  options: { value: string; label: string }[],
  value: string,
) {
  return options.find((option) => option.value === value)?.label ?? value;
}
