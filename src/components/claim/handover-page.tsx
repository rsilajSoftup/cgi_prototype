"use client";

import { AssistantPanel } from "@/components/claim/assistant-panel";
import { ClaimProgress } from "@/components/claim/claim-progress";
import { HandoverBanner } from "@/components/claim/handover-banner";
import { HandoverFlow } from "@/components/claim/handover-flow";
import { SaveAndExit } from "@/components/claim/save-and-exit";
import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { useCopy } from "@/lib/i18n/use-copy";

export function HandoverPage() {
  const { a } = useCopy();
  const { lastFormStageId } = useClaimFormContext();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <ClaimProgress currentStageId={lastFormStageId} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section
          aria-labelledby="handover-heading"
          className="border-border bg-card space-y-8 rounded-2xl border p-6 sm:p-8"
        >
          <div className="space-y-3">
            <h1
              id="handover-heading"
              className="text-foreground text-3xl font-semibold tracking-tight"
            >
              {a("humanHelpTitle")}
            </h1>
          </div>
          <HandoverBanner />
          <HandoverFlow />
          <SaveAndExit stageId={lastFormStageId} />
        </section>
        <div className="hidden lg:block">
          <AssistantPanel variant="sidebar" />
        </div>
      </div>
    </div>
  );
}
