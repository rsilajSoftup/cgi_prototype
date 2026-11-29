"use client";

import { useState } from "react";
import Link from "next/link";

import { useAssistant } from "@/components/providers/assistant-provider";
import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/i18n/use-copy";

export function DataControls({ headingLevel = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const { a } = useCopy();
  const { savedSummary, savedError, savedHydrated, deleteSaved, startNewClaim, handover, submission } =
    useClaimFormContext();
  const { resetAssistant } = useAssistant();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const Heading = headingLevel;

  const savedLabel = !savedHydrated
    ? a("privacyCheckingSave")
    : savedError
      ? a("privacySaveInvalid")
      : savedSummary
        ? a("privacySavePresent")
        : a("privacySaveAbsent");

  return (
    <section aria-labelledby="data-controls-heading" className="space-y-4">
      <Heading id="data-controls-heading" className="text-lg font-semibold">
        {a("privacyControlsTitle")}
      </Heading>
      <p role="status" className="text-sm leading-relaxed">
        {savedLabel}
        {savedSummary ? ` (${savedSummary.reference})` : null}
        {handover?.status === "requested" ? ` · ${a("helpConfirmationStatus")}` : null}
        {submission ? ` · ${a("stageSubmitted")}` : null}
      </p>
      <p className="text-muted-foreground text-sm leading-relaxed">{a("privacyDeleteExplainer")}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
          <Button
            type="button"
            variant="outline"
            size="xl"
            onClick={() => setConfirmDelete(true)}
            disabled={!savedSummary && !savedError}
          >
            {a("deleteSaved")}
          </Button>
        )}
        {confirmNew ? (
          <Button
            type="button"
            variant="destructive"
            size="xl"
            onClick={() => {
              startNewClaim();
              resetAssistant();
              setConfirmNew(false);
            }}
          >
            {a("startNewConfirm")}
          </Button>
        ) : (
          <Button type="button" variant="outline" size="xl" onClick={() => setConfirmNew(true)}>
            {a("startAnother")}
          </Button>
        )}
        <Button asChild variant="outline" size="xl">
          <Link href="/claim/insurance">{a("navStart")}</Link>
        </Button>
      </div>
      {confirmNew ? (
        <p className="text-sm leading-relaxed">{a("privacyStartNewExplainer")}</p>
      ) : null}
    </section>
  );
}
