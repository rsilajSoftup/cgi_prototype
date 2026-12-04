"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";

import { WhyNote } from "@/components/form/field";
import { useAssistant } from "@/components/providers/assistant-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  createClaimReference,
  formatSubmittedOn,
  useClaimFormContext,
} from "@/components/providers/claim-form-provider";
import {
  currencyOptions,
  documentTypeCopy,
  expenseTypeOptions,
  incidentTypeOptions,
  insuranceTypeOptions,
  localizedOptionLabel,
  relationshipOptions,
  treatmentTypeOptions,
  treatmentUrgencyOptions,
} from "@/lib/claim/options";
import { FORM_STAGES, type FormStageId } from "@/lib/claim/stages";
import { formatFileSize } from "@/lib/claim/file-validation";
import { formatTotals } from "@/lib/claim/totals";
import { fill, stageTitle, translateError } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import { stepSchemas, type ClaimDraft } from "@/lib/validation/schemas";

function SummaryItem({
  label,
  value,
  empty,
}: {
  label: string;
  value: string;
  empty: string;
}) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="text-foreground text-base font-medium whitespace-pre-wrap">
        {value || empty}
      </dd>
    </div>
  );
}

function SummarySection({
  stageId,
  title,
  editLabel,
  children,
}: {
  stageId: FormStageId;
  title: string;
  editLabel: string;
  children: React.ReactNode;
}) {
  const stage = FORM_STAGES.find((item) => item.id === stageId);

  return (
    <section className="border-border space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {stage ? (
          <Link
            href={stage.href}
            className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
          >
            {editLabel}
          </Link>
        ) : null}
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function incompleteSteps(values: ClaimDraft) {
  return (Object.keys(stepSchemas) as FormStageId[]).filter((id) => {
    if (id === "review") return false;
    return !stepSchemas[id].safeParse(values).success;
  });
}

export function ReviewStep() {
  const { a, locale } = useCopy();
  const empty = a("notProvided");
  const item = (label: string, value: string) => (
    <SummaryItem label={label} value={value} empty={empty} />
  );
  const edit = (id: FormStageId) => fill(a("editSection"), { title: stageTitle(locale, id) });
  const { getValues, setValue, setError, clearErrors, watch, formState } =
    useFormContext<ClaimDraft>();
  const { submission, setSubmission, markVisited, deleteSaved } = useClaimFormContext();
  const { suggestions, approvedNotes } = useAssistant();
  const [missing, setMissing] = useState<FormStageId[]>([]);
  const values = watch();
  const pendingSuggestions = suggestions.filter((entry) => entry.status === "pending");
  const declarationError = formState.errors.declarationAccepted;

  useEffect(() => {
    if (!submission) return;
    document.getElementById("stage-heading")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [submission]);

  if (submission) {
    return (
      <div className="space-y-6">
        <p
          role="status"
          className="bg-secondary text-secondary-foreground rounded-lg px-4 py-3 text-base leading-relaxed"
        >
          {a("submittedStatus")}
        </p>
        {missing.length > 0 ? (
          <p className="text-muted-foreground text-sm leading-relaxed">{a("submittedIncomplete")}</p>
        ) : null}
        <dl className="grid gap-4 sm:grid-cols-2">
          {item(a("claimReference"), submission.reference)}
          {item(a("submitted"), submission.submittedOn)}
        </dl>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button asChild variant="outline" size="xl">
            <Link href="/">{a("backHome")}</Link>
          </Button>
          <Button asChild size="xl">
            <Link href="/track">{a("trackThis")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = getValues();
    const unfinished = incompleteSteps(current);
    setMissing(unfinished);
    if (!current.declarationAccepted) {
      setError("declarationAccepted", {
        type: "manual",
        message: "Tick the box to confirm you have reviewed the information",
      });
      window.requestAnimationFrame(() => {
        document.getElementById("review-submit-errors")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        document.getElementById("declaration-accepted")?.focus();
      });
      return;
    }
    clearErrors("declarationAccepted");

    markVisited("review");
    const submission = {
      reference: createClaimReference(),
      submittedOn: formatSubmittedOn(),
    };
    void fetch("/api/claims", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...submission, values: current }),
    }).catch(() => {
      /* Browser confirmation still completes if local SQLite is unavailable. */
    });
    setSubmission(submission);
    deleteSaved();
  }

  function yesNo(value: string) {
    if (value === "yes") return a("yes");
    if (value === "no") return a("no");
    return "";
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <WhyNote>{a("whyReview")}</WhyNote>
      <p className="text-muted-foreground text-sm leading-relaxed">{a("youCanEditAnswer")}</p>
      {missing.length > 0 ? (
        <div role="alert" className="border-destructive text-destructive rounded-lg border px-4 py-3 text-sm">
          <p className="font-medium">{a("missingSections")}</p>
          <ul className="mt-2 list-disc pl-5">
            {missing.map((id) => {
              const stage = FORM_STAGES.find((entry) => entry.id === id);
              return (
                <li key={id}>
                  <Link href={stage?.href ?? "/"} className="underline">
                    {stageTitle(locale, id)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <SummarySection stageId="insurance" title={a("reviewInsurance")} editLabel={edit("insurance")}>
        {item(a("labelPolicy"), values.policyNumber)}
        {item(
          a("insuranceType"),
          localizedOptionLabel(locale, insuranceTypeOptions(locale), values.insuranceType),
        )}
        {item(a("claimDate"), values.claimDate)}
        {item(a("incidentDateField"), values.incidentDate)}
        {item(a("treatmentCountry"), values.treatmentCountry)}
      </SummarySection>

      <SummarySection stageId="claimant" title={a("reviewClaimant")} editLabel={edit("claimant")}>
        {item(a("labelName"), `${values.firstName} ${values.lastName}`.trim())}
        {item(a("dateOfBirth"), values.dateOfBirth)}
        {item(a("email"), values.email)}
        {item(a("phone"), values.phone)}
        {item(
          a("address"),
          [values.address, values.postalCode, values.city].filter(Boolean).join(", "),
        )}
        {item(
          a("relationship"),
          localizedOptionLabel(locale, relationshipOptions(locale), values.relationship),
        )}
      </SummarySection>

      <SummarySection stageId="incident" title={a("reviewIncident")} editLabel={edit("incident")}>
        {item(
          a("labelType"),
          localizedOptionLabel(locale, incidentTypeOptions(locale), values.incidentType),
        )}
        {values.symptomDate && values.symptomDate !== values.incidentDate
          ? item(a("dateSymptoms"), values.symptomDate)
          : null}
        {item(a("medicalAssistanceReceived"), yesNo(values.medicalAssistance))}
        <div className="sm:col-span-2 space-y-4">
          {item(a("originalAnswer"), values.incidentDescription)}
          {approvedNotes.length > 0 ? item(a("approvedNotes"), approvedNotes.join("\n")) : null}
          {pendingSuggestions.length > 0
            ? item(
                a("pendingSuggestions"),
                pendingSuggestions.map((entry) => entry.text).join("\n"),
              )
            : null}
          {item(a("additionalInfo"), values.additionalIncidentInfo)}
        </div>
      </SummarySection>

      <SummarySection stageId="treatment" title={a("reviewTreatment")} editLabel={edit("treatment")}>
        {values.treatments.map((treatment, index) => (
          <div key={`treatment-${index}`} className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
            {item(fill(a("labelProvider"), { n: index + 1 }), treatment.providerName)}
            {item(
              a("labelLocation"),
              [treatment.location, treatment.country].filter(Boolean).join(", "),
            )}
            {item(a("labelDate"), treatment.date)}
            {item(
              a("labelType"),
              localizedOptionLabel(locale, treatmentTypeOptions(locale), treatment.type),
            )}
            {item(
              a("treatmentUrgency"),
              localizedOptionLabel(locale, treatmentUrgencyOptions(locale), treatment.urgency),
            )}
            {item(a("labelDetails"), treatment.details)}
          </div>
        ))}
      </SummarySection>

      <SummarySection stageId="expenses" title={a("reviewExpenses")} editLabel={edit("expenses")}>
        {values.expenses.map((expense, index) => (
          <div key={`expense-${index}`} className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
            {item(
              fill(a("expenseN"), { n: index + 1 }),
              localizedOptionLabel(locale, expenseTypeOptions(locale), expense.type),
            )}
            {item(a("labelDate"), expense.date)}
            {item(a("labelDescription"), expense.description)}
            {item(
              a("amount"),
              `${expense.amount} ${localizedOptionLabel(locale, currencyOptions(locale), expense.currency)}`.trim(),
            )}
            {item(a("labelAlreadyPaid"), yesNo(expense.paid))}
          </div>
        ))}
        {item(a("totalClaimed"), formatTotals(values.expenses, locale))}
      </SummarySection>

      <SummarySection stageId="documents" title={a("reviewDocuments")} editLabel={edit("documents")}>
        {values.documents.map((document) => {
          const meta = documentTypeCopy(locale, document.id);
          const status =
            document.status === "available"
              ? document.fileName
                ? fill(a("docStatusAvailableFile"), { file: document.fileName })
                : a("docStatusAvailableEmpty")
              : document.status === "later"
                ? a("docStatusLater")
                : document.status === "unavailable"
                  ? a("docStatusUnavailable")
                  : document.status === "notApplicable"
                    ? a("docStatusNotApplicable")
                    : a("docStatusNone");
          return (
            <div key={document.id} className="sm:col-span-2 grid gap-2">
              {item(meta.label, status)}
              {document.status === "available" && document.fileName
                ? item(
                    a("docFileType"),
                    `${document.fileType || "—"} · ${a("docFileSize")}: ${formatFileSize(document.fileSize)}`,
                  )
                : null}
              {document.status === "unavailable" && document.unavailableNote
                ? item(
                    a("docUnavailableNote"),
                    fill(a("docStatusUnavailableNote"), { note: document.unavailableNote }),
                  )
                : null}
            </div>
          );
        })}
      </SummarySection>

      <SummarySection
        stageId="reimbursement"
        title={a("reviewReimbursement")}
        editLabel={edit("reimbursement")}
      >
        {item(a("accountHolder"), values.accountHolder)}
        {item(a("iban"), values.iban)}
        {item(a("bic"), values.bic)}
        {item(a("bankCountry"), values.bankCountry)}
      </SummarySection>

      <div className="space-y-3">
        <label
          htmlFor="declaration-accepted"
          className="flex items-start gap-3 rounded-lg border px-4 py-3 text-base leading-relaxed"
        >
          <Checkbox
            id="declaration-accepted"
            className="mt-1 size-5"
            checked={values.declarationAccepted}
            onCheckedChange={(checked) =>
              setValue("declarationAccepted", checked === true, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            aria-invalid={declarationError ? true : undefined}
          />
          <span>
            {a("declaration")}{" "}
            <span className="text-muted-foreground">{a("required")}</span>
          </span>
        </label>
        {declarationError ? (
          <p role="alert" className="text-destructive text-sm">
            {translateError(locale, declarationError.message)}
          </p>
        ) : null}
      </div>

      <div className="space-y-3">
        {declarationError ? (
          <p id="review-submit-errors" role="alert" className="text-destructive text-sm">
            {a("submitNeedsDeclaration")}
          </p>
        ) : (
          <p id="review-submit-errors" className="text-muted-foreground text-sm leading-relaxed">
            {a("submitPrototypeHint")}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button asChild variant="outline" size="xl">
            <Link href="/claim/reimbursement">
              <ArrowLeft data-icon="inline-start" />
              {fill(a("backTo"), { title: stageTitle(locale, "reimbursement") })}
            </Link>
          </Button>
          <Button type="submit" size="xl">
            {a("confirmSubmit")}
          </Button>
        </div>
      </div>
    </form>
  );
}
