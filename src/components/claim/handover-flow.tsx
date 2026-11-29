"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";

import { useAssistant } from "@/components/providers/assistant-provider";
import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Button } from "@/components/ui/button";
import { documentStatusOptions, documentTypeCopy } from "@/lib/claim/options";
import { FORM_STAGES } from "@/lib/claim/stages";
import {
  ASSISTANCE_REASONS,
  buildHandoverFacts,
  canConfirmHandover,
  emptyHandover,
  snapshotSuggestions,
  type AssistanceReason,
} from "@/lib/handover/handover";
import { fill, stageTitle, type AppKey } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import type { ClaimDraft } from "@/lib/validation/schemas";

const FACT_LABELS: Record<string, AppKey> = {
  policyNumber: "policyNumber",
  insuranceType: "insuranceType",
  claimDate: "claimDate",
  incidentDate: "incidentDateField",
  treatmentCountry: "treatmentCountry",
  firstName: "firstName",
  lastName: "lastName",
  email: "email",
  phone: "phone",
  incidentType: "incidentType",
  symptomDate: "dateSymptoms",
  incidentDescription: "incidentDescription",
  medicalAssistance: "medicalAssistanceReceived",
  treatmentProvider: "providerName",
  treatmentDate: "labelDate",
  expenseCount: "helpExpenseCount",
};

const REASON_KEYS: Record<AssistanceReason, AppKey> = {
  understandQuestion: "helpReasonUnderstand",
  documents: "helpReasonDocuments",
  difficultyForm: "helpReasonDifficulty",
  speakToPerson: "helpReasonSpeak",
  other: "helpReasonOther",
};

const SUGGESTION_STATUS: Record<string, AppKey> = {
  pending: "helpAiPending",
  accepted: "helpAiAccepted",
  rejected: "helpAiRejected",
  edited: "helpAiEdited",
};

export function HandoverFlow() {
  const { a, locale } = useCopy();
  const { watch } = useFormContext<ClaimDraft>();
  const {
    lastFormStageId,
    handover,
    updateHandover,
    confirmHandoverRequest,
    unclearFieldIds,
  } = useClaimFormContext();
  const { suggestions, setOpen } = useAssistant();
  const [step, setStep] = useState<"reason" | "summary" | "done">(
    handover?.status === "requested" ? "done" : "reason",
  );
  const [confirmError, setConfirmError] = useState(false);

  const draft = handover ?? emptyHandover(lastFormStageId);
  const values = watch();
  const facts = useMemo(
    () => buildHandoverFacts(values, lastFormStageId),
    [values, lastFormStageId],
  );

  const claimHref = `/claim/${lastFormStageId}`;
  const requestedAtLabel = draft.requestedAt
    ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(draft.requestedAt))
    : "";

  function goToSummary() {
    updateHandover({
      ...draft,
      currentStageId: lastFormStageId,
      unclearFieldIds,
      suggestions: snapshotSuggestions(suggestions),
    });
    setStep("summary");
  }

  function confirm() {
    const next = {
      ...draft,
      currentStageId: lastFormStageId,
      unclearFieldIds,
      suggestions: snapshotSuggestions(suggestions),
    };
    updateHandover(next);
    const result = confirmHandoverRequest(next);
    if (!result) {
      setConfirmError(true);
      return;
    }
    setConfirmError(false);
    setOpen(false);
    setStep("done");
  }

  if (step === "done" && draft.status === "requested") {
    return (
      <div className="space-y-6">
        <p role="status" className="bg-secondary text-secondary-foreground rounded-lg px-4 py-3 text-base">
          {a("helpConfirmationStatus")}
        </p>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">{a("helpReference")}</dt>
            <dd className="font-medium">{draft.reference}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">{a("helpRequestedAt")}</dt>
            <dd className="font-medium">{requestedAtLabel}</dd>
          </div>
        </dl>
        <p className="text-muted-foreground text-base leading-relaxed">{a("helpConfirmationBody")}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="xl">
            <Link href={claimHref}>{a("helpBackClaim")}</Link>
          </Button>
          <Button type="button" variant="outline" size="xl" onClick={() => setStep("summary")}>
            {a("helpViewSummary")}
          </Button>
        </div>
      </div>
    );
  }

  if (step === "summary") {
    const docStatusLabel = (status: string) =>
      documentStatusOptions(locale).find((item) => item.value === status)?.label ?? a("docStatusNone");

    return (
      <div className="space-y-8">
        <p className="text-muted-foreground text-base leading-relaxed">{a("helpSummaryLead")}</p>
        <p className="text-muted-foreground text-sm leading-relaxed">{a("humanHelpIncluded")}</p>

        <section className="space-y-2" aria-labelledby="help-progress-heading">
          <h2 id="help-progress-heading" className="text-lg font-semibold">
            {a("helpProgress")}
          </h2>
          <p>
            {fill(a("savedStepOf"), { n: String(facts.stepNumber), total: String(facts.totalSteps) })}
            {": "}
            {stageTitle(locale, facts.currentStageId)}
          </p>
        </section>

        <section className="space-y-3" aria-labelledby="help-entered-heading">
          <h2 id="help-entered-heading" className="text-lg font-semibold">
            {a("helpEntered")}
          </h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {facts.userFacts.map((item) => (
              <div key={item.id}>
                <dt className="text-muted-foreground text-sm">{a(FACT_LABELS[item.id] ?? "notProvided")}</dt>
                <dd>
                  <span className="text-muted-foreground mr-2 text-xs font-medium uppercase tracking-wide">
                    {a("helpSourceUser")}
                  </span>
                  <span className="font-medium">
                    {item.provided ? item.value : a("helpNotEntered")}
                  </span>
                </dd>
              </div>
            ))}
            <div>
              <dt className="text-muted-foreground text-sm">{a("helpBankStatus")}</dt>
              <dd className="font-medium">
                {facts.bankDetailsProvided ? a("helpBankProvided") : a("helpBankMissing")}
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-2" aria-labelledby="help-incomplete-heading">
          <h2 id="help-incomplete-heading" className="text-lg font-semibold">
            {a("helpIncomplete")}
          </h2>
          {facts.incompleteStageIds.length === 0 ? (
            <p className="text-muted-foreground text-sm">{a("helpIncompleteNone")}</p>
          ) : (
            <ul className="list-disc space-y-1 pl-5">
              {facts.incompleteStageIds.map((id) => {
                const stage = FORM_STAGES.find((item) => item.id === id);
                return (
                  <li key={id}>
                    <Link href={stage?.href ?? claimHref} className="text-primary underline">
                      {stageTitle(locale, id)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="space-y-2" aria-labelledby="help-docs-heading">
          <h2 id="help-docs-heading" className="text-lg font-semibold">
            {a("helpDocuments")}
          </h2>
          <ul className="space-y-2">
            {facts.documents.map((item) => (
              <li key={item.id} className="text-sm leading-relaxed">
                <span className="font-medium">{documentTypeCopy(locale, item.id).label}</span>
                {": "}
                {item.status ? docStatusLabel(item.status) : a("docStatusNone")}
                {item.fileName ? ` — ${item.fileName}` : ""}
                {item.fileMissing ? ` (${a("fileNeedsReupload").split(".")[0]})` : ""}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-2" aria-labelledby="help-unclear-heading">
          <h2 id="help-unclear-heading" className="text-lg font-semibold">
            {a("helpUnclear")}
          </h2>
          {unclearFieldIds.length === 0 ? (
            <p className="text-muted-foreground text-sm">{a("helpUnclearNone")}</p>
          ) : (
            <ul className="list-disc pl-5">
              {unclearFieldIds.map((id) => (
                <li key={id}>{FACT_LABELS[id] ? a(FACT_LABELS[id]) : id}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-2" aria-labelledby="help-ai-heading">
          <h2 id="help-ai-heading" className="text-lg font-semibold">
            {a("helpAiSuggestions")}
          </h2>
          {(draft.suggestions.length ? draft.suggestions : snapshotSuggestions(suggestions)).length ===
          0 ? (
            <p className="text-muted-foreground text-sm">{a("helpAiNone")}</p>
          ) : (
            <ul className="space-y-3">
              {(draft.suggestions.length ? draft.suggestions : snapshotSuggestions(suggestions)).map(
                (item) => (
                  <li key={item.id} className="border-border rounded-lg border p-3">
                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                      {a("helpSourceAi")}
                    </p>
                    <p className="text-sm leading-relaxed">{item.text}</p>
                    <p className="text-sm font-medium">{a(SUGGESTION_STATUS[item.status] ?? "helpAiPending")}</p>
                  </li>
                ),
              )}
            </ul>
          )}
        </section>

        {draft.status !== "requested" ? (
          <div className="space-y-2">
            <label htmlFor="helper-notes" className="text-base font-medium">
              {a("helpNotesLabel")}
            </label>
            <p id="helper-notes-hint" className="text-muted-foreground text-sm">
              {a("helpNotesHint")}
            </p>
            <textarea
              id="helper-notes"
              aria-describedby="helper-notes-hint"
              className="border-input bg-background min-h-28 w-full rounded-lg border px-3 py-2 text-base"
              value={draft.helperNotes}
              onChange={(event) => updateHandover({ helperNotes: event.target.value })}
            />
          </div>
        ) : (
          draft.helperNotes ? (
            <p className="text-sm leading-relaxed">
              {a("helpNotesLabel")}: {draft.helperNotes}
            </p>
          ) : null
        )}

        {confirmError ? (
          <p role="alert" className="text-destructive text-sm">
            {a("helpNeedReason")}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          {draft.status === "requested" ? (
            <Button asChild size="xl">
              <Link href={claimHref}>{a("helpBackClaim")}</Link>
            </Button>
          ) : (
            <>
              <Button type="button" size="xl" onClick={confirm}>
                {a("helpConfirm")}
              </Button>
              <Button type="button" variant="outline" size="xl" onClick={() => setStep("reason")}>
                {a("humanHelpReasonLegend")}
              </Button>
            </>
          )}
          <Button asChild variant="outline" size="xl">
            <Link href={claimHref}>{a("helpBackClaim")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <p className="text-muted-foreground text-base leading-relaxed">{a("humanHelpLead")}</p>
      <p className="text-muted-foreground text-base leading-relaxed">{a("humanHelpWhatHappens")}</p>
      <p className="text-muted-foreground text-sm leading-relaxed">{a("humanHelpIncluded")}</p>

      <fieldset className="space-y-3">
        <legend className="text-foreground text-base font-medium">{a("humanHelpReasonLegend")}</legend>
        {ASSISTANCE_REASONS.map((reason) => (
          <label
            key={reason}
            className="border-border hover:bg-muted/60 flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-base"
          >
            <input
              type="radio"
              name="assistance-reason"
              value={reason}
              checked={draft.reason === reason}
              className="mt-1 size-5 accent-primary"
              onChange={() => {
                setConfirmError(false);
                updateHandover({ reason, currentStageId: lastFormStageId });
              }}
            />
            <span>{a(REASON_KEYS[reason])}</span>
          </label>
        ))}
      </fieldset>

      <div className="space-y-2">
        <label htmlFor="help-message" className="text-base font-medium">
          {a("helpMessageLabel")} <span className="text-muted-foreground font-normal">{a("optional")}</span>
        </label>
        <p id="help-message-hint" className="text-muted-foreground text-sm">
          {a("helpMessageHint")}
        </p>
        <textarea
          id="help-message"
          aria-describedby="help-message-hint"
          className="border-input bg-background min-h-28 w-full rounded-lg border px-3 py-2 text-base"
          value={draft.message}
          onChange={(event) => updateHandover({ message: event.target.value })}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="xl"
          onClick={() => {
            if (!canConfirmHandover({ ...draft, reason: draft.reason })) {
              setConfirmError(true);
              return;
            }
            setConfirmError(false);
            goToSummary();
          }}
        >
          {a("helpContinueSummary")}
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link href={claimHref}>{a("helpBackClaim")}</Link>
        </Button>
      </div>
      {confirmError ? (
        <p role="alert" className="text-destructive text-sm">
          {a("helpNeedReason")}
        </p>
      ) : null}
    </div>
  );
}
