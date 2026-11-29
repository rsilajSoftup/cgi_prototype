"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";

export function SavedClaimCard() {
  const { a, locale } = useCopy();
  const searchParams = useSearchParams();
  const { savedSummary, savedError, savedHydrated, resumeSavedClaim, deleteSaved } =
    useClaimFormContext();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const justSaved = searchParams.get("saved") === "1";
  const saveError = searchParams.get("saveError") === "1";

  const savedAtLabel = savedSummary
    ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(savedSummary.savedAt))
    : "";

  return (
    <section
      aria-labelledby="saved-claim-heading"
      className="border-border bg-card space-y-4 rounded-2xl border p-6"
    >
      <h2 id="saved-claim-heading" className="text-lg font-semibold">
        {a("savedClaimTitle")}
      </h2>
      {justSaved ? (
        <p role="status" className="text-foreground text-sm font-medium">
          {a("saveConfirm")}
        </p>
      ) : null}
      {saveError ? (
        <p role="alert" className="text-destructive text-sm">
          {a("saveFailed")}
        </p>
      ) : null}
      {savedError ? (
        <div className="space-y-3">
          <p role="alert" className="text-destructive text-sm leading-relaxed">
            {a("savedInvalid")}
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">{a("privacyDeleteExplainer")}</p>
          {confirmDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="xl"
              onClick={() => {
                deleteSaved();
                setConfirmDelete(false);
              }}
            >
              {a("deleteSavedConfirm")}
            </Button>
          ) : (
            <Button type="button" variant="outline" size="xl" onClick={() => setConfirmDelete(true)}>
              {a("deleteSaved")}
            </Button>
          )}
        </div>
      ) : null}
      {!savedError && !savedSummary && savedHydrated ? (
        <p className="text-muted-foreground text-sm leading-relaxed">{a("savedEmpty")}</p>
      ) : null}
      {savedSummary ? (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm leading-relaxed">{a("youCanEdit")}</p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground text-sm">{a("savedReference")}</dt>
              <dd className="text-foreground font-medium">{savedSummary.reference}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">{a("savedAt")}</dt>
              <dd className="text-foreground font-medium">{savedAtLabel}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">{a("savedProgress")}</dt>
              <dd className="text-foreground font-medium">
                {fill(a("savedStepOf"), {
                  n: String(savedSummary.stepNumber),
                  total: String(savedSummary.totalSteps),
                })}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">{a("savedStatusLabel")}</dt>
              <dd className="text-foreground font-medium">
                {savedSummary.assistanceRequested ? a("helpConfirmationStatus") : a("savedStatus")}
              </dd>
            </div>
          </dl>
          {savedSummary.assistanceRequested ? (
            <p className="text-muted-foreground text-sm leading-relaxed">{a("helpBanner")}</p>
          ) : null}
          <p className="text-muted-foreground text-sm leading-relaxed">{a("savedStorageNote")}</p>
          <p className="text-muted-foreground text-sm leading-relaxed">{a("privacyDeleteExplainer")}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="xl" asChild>
              <Link
                href={`/claim/${savedSummary.currentStageId}`}
                onClick={(event) => {
                  const result = resumeSavedClaim();
                  if (!result.ok) event.preventDefault();
                }}
              >
                {a("continueClaim")}
              </Link>
            </Button>
            {savedSummary.assistanceRequested ? (
              <Button variant="outline" size="xl" asChild>
                <Link
                  href="/claim/handover"
                  onClick={(event) => {
                    const result = resumeSavedClaim();
                    if (!result.ok) event.preventDefault();
                  }}
                >
                  {a("helpViewSummary")}
                </Link>
              </Button>
            ) : null}
            {confirmDelete ? (
              <Button
                type="button"
                variant="destructive"
                size="xl"
                onClick={() => {
                  deleteSaved();
                  setConfirmDelete(false);
                }}
              >
                {a("deleteSavedConfirm")}
              </Button>
            ) : (
              <Button type="button" variant="outline" size="xl" onClick={() => setConfirmDelete(true)}>
                {a("deleteSaved")}
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
