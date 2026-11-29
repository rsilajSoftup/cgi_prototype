"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useFormContext } from "react-hook-form";

import { ExplainThis } from "@/components/claim/explain-this";
import { WhyNote } from "@/components/form/field";
import { PrivacyHint } from "@/components/privacy/privacy-hint";
import { StepForm } from "@/components/form/step-form";
import { Button } from "@/components/ui/button";
import { useAssistant } from "@/components/providers/assistant-provider";
import { usePreferences } from "@/components/providers/preferences-provider";
import { DOCUMENT_TYPES, documentStatusOptions, documentTypeCopy } from "@/lib/claim/options";
import {
  documentFileKind,
  formatFileSize,
  validateDocumentFile,
} from "@/lib/claim/file-validation";
import { fill, translateError } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import type { ClaimDraft } from "@/lib/validation/schemas";

export function DocumentsStep() {
  const { a, locale } = useCopy();
  const { preferences } = usePreferences();
  const { send, setOpen } = useAssistant();
  const { register, setValue, watch, formState } = useFormContext<ClaimDraft>();
  const documents = watch("documents");
  const statuses = documentStatusOptions(locale);
  const [fileErrors, setFileErrors] = useState<Record<number, string>>({});

  return (
    <StepForm stageId="documents">
      <WhyNote>{a("whyDocuments")}</WhyNote>
      <p className="text-muted-foreground text-sm leading-relaxed">{a("docPolicyNote")}</p>
      <p className="text-muted-foreground text-sm leading-relaxed">{a("docTempNote")}</p>
      <PrivacyHint topic="documents" />
      <p className="text-muted-foreground text-sm leading-relaxed">{a("docAddLaterNote")}</p>
      <ExplainThis fieldId="documents" />
      <ul className="space-y-6">
        {DOCUMENT_TYPES.map((category, index) => {
          const current = documents?.[index];
          const statusError = formState.errors.documents?.[index]?.status;
          const fieldId = `documents-${index}-status`;
          const copy = documentTypeCopy(locale, category.id);
          const fileError = fileErrors[index];
          const inputId = `document-file-${index}`;

          return (
            <li
              key={category.id}
              className="border-border space-y-4 rounded-xl border p-4 sm:p-5"
            >
              <div className="space-y-2">
                <h2 className="text-foreground text-lg font-semibold">{copy.label}</h2>
                <p className="text-sm">
                  <span className="font-medium">{a("docRoleLabel")}: </span>
                  {copy.roleLabel}
                </p>
                <p className="text-sm leading-relaxed">
                  <span className="font-medium">{a("docPurposeLabel")}: </span>
                  {copy.purpose}
                </p>
                <p className="text-sm leading-relaxed">
                  <span className="font-medium">{a("docWhyUsefulLabel")}: </span>
                  {copy.why}
                </p>
                {preferences.aiEnabled ? (
                  <button
                    type="button"
                    className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
                    onClick={() => {
                      setOpen(true);
                      void send("documents", { fieldId: category.id });
                    }}
                  >
                    {a("docAskAbout")}
                  </button>
                ) : null}
              </div>

              <fieldset
                aria-describedby={`${fieldId}-hint`}
                aria-invalid={statusError ? true : undefined}
              >
                <legend className="text-foreground text-base font-semibold">
                  {a("docStatusLabel")}{" "}
                  <span className="text-muted-foreground font-normal">{a("requiredStatus")}</span>
                </legend>
                <p id={`${fieldId}-hint`} className="text-muted-foreground mt-2 text-sm">
                  {copy.hint}
                </p>
                <div className="mt-4 grid gap-2">
                  {statuses.map((status) => (
                    <label
                      key={status.value}
                      className="border-border hover:bg-muted/60 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-base"
                    >
                      <input
                        type="radio"
                        value={status.value}
                        className="size-5 accent-primary"
                        {...register(`documents.${index}.status`, {
                          onChange: (event) => {
                            const next = event.target.value;
                            if (next !== "available") {
                              setValue(`documents.${index}.fileName`, "");
                              setValue(`documents.${index}.fileType`, "");
                              setValue(`documents.${index}.fileSize`, 0);
                              setValue(`documents.${index}.fileMissing`, false);
                              setFileErrors((currentErrors) => ({ ...currentErrors, [index]: "" }));
                            }
                            if (next !== "unavailable") {
                              setValue(`documents.${index}.unavailableNote`, "");
                            }
                          },
                        })}
                      />
                      {status.label}
                    </label>
                  ))}
                </div>
                {statusError ? (
                  <p role="alert" className="text-destructive mt-2 text-sm">
                    {translateError(locale, statusError.message)}
                  </p>
                ) : null}
              </fieldset>

              {current?.status === "unavailable" ? (
                <div className="space-y-2">
                  <label htmlFor={`document-note-${index}`} className="text-sm font-medium">
                    {a("docUnavailableNote")}{" "}
                    <span className="text-muted-foreground font-normal">{a("optional")}</span>
                  </label>
                  <p id={`document-note-${index}-hint`} className="text-muted-foreground text-sm">
                    {a("docUnavailableNoteHint")}
                  </p>
                  <textarea
                    id={`document-note-${index}`}
                    aria-describedby={`document-note-${index}-hint`}
                    rows={3}
                    className="border-input bg-background min-h-16 w-full rounded-lg border px-3 py-2 text-base"
                    {...register(`documents.${index}.unavailableNote`)}
                  />
                </div>
              ) : null}

              {current?.status === "available" ? (
                <div className="space-y-3">
                  <details className="border-border rounded-lg border px-3 py-2">
                    <summary className="min-h-11 cursor-pointer text-sm font-medium">
                      {a("docCaptureTitle")}
                    </summary>
                    <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                      {a("docCaptureBody")}
                    </p>
                  </details>
                  <p className="text-sm font-medium">{a("sampleFile")}</p>
                  <p className="text-muted-foreground text-sm">{a("maxFileHint")}</p>
                  {current.fileMissing && current.fileName ? (
                    <p role="status" className="text-sm leading-relaxed">
                      {fill(a("fileNeedsReupload"), { file: current.fileName })}
                    </p>
                  ) : null}
                  {current.fileName && !current.fileMissing ? (
                    <div className="space-y-3 rounded-lg border px-3 py-3">
                      <p className="text-sm font-medium">{current.fileName}</p>
                      <p className="text-muted-foreground text-sm">
                        {a("docFileType")}: {current.fileType || documentFileKind(current.fileName, "")}
                        {" · "}
                        {a("docFileSize")}: {formatFileSize(current.fileSize)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="xl"
                          onClick={() => globalThis.document.getElementById(inputId)?.click()}
                        >
                          {a("replaceFile")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="xl"
                          onClick={() => {
                            setValue(`documents.${index}.fileName`, "", { shouldDirty: true });
                            setValue(`documents.${index}.fileType`, "", { shouldDirty: true });
                            setValue(`documents.${index}.fileSize`, 0, { shouldDirty: true });
                            setValue(`documents.${index}.fileMissing`, false, { shouldDirty: true });
                            setFileErrors((currentErrors) => ({ ...currentErrors, [index]: "" }));
                          }}
                        >
                          <X data-icon="inline-start" />
                          {a("removeFile")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-border rounded-lg border border-dashed px-3 py-3">
                      <label htmlFor={inputId} className="text-sm font-medium">
                        {a("chooseSample")}
                      </label>
                    </div>
                  )}
                  <input
                    id={inputId}
                    type="file"
                    className={
                      current.fileName && !current.fileMissing
                        ? "sr-only"
                        : "mt-2 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-md file:border file:border-border file:bg-secondary file:px-3"
                    }
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    aria-label={a("chooseSample")}
                    aria-describedby={fileError ? `${inputId}-error` : `${inputId}-hint`}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (!file) return;
                      const result = validateDocumentFile(file);
                      if (!result.ok) {
                        setFileErrors((currentErrors) => ({
                          ...currentErrors,
                          [index]:
                            result.error === "too-large"
                              ? a("fileErrorTooLarge")
                              : a("fileErrorUnsupported"),
                        }));
                        return;
                      }
                      setFileErrors((currentErrors) => ({ ...currentErrors, [index]: "" }));
                      setValue(`documents.${index}.fileName`, file.name, { shouldDirty: true });
                      setValue(
                        `documents.${index}.fileType`,
                        documentFileKind(file.name, file.type),
                        { shouldDirty: true },
                      );
                      setValue(`documents.${index}.fileSize`, file.size, { shouldDirty: true });
                      setValue(`documents.${index}.fileMissing`, false, { shouldDirty: true });
                    }}
                  />
                  <p id={`${inputId}-hint`} className="sr-only">
                    {a("maxFileHint")}
                  </p>
                  {fileError ? (
                    <p id={`${inputId}-error`} role="alert" className="text-destructive text-sm">
                      {fileError}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </StepForm>
  );
}
