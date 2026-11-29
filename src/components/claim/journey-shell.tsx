"use client";

import type { ReactNode } from "react";

import { AssistantPanel } from "@/components/claim/assistant-panel";
import { ClaimNavigation } from "@/components/claim/claim-navigation";
import { ClaimProgress } from "@/components/claim/claim-progress";
import { GetHumanHelp } from "@/components/claim/get-human-help";
import { HandoverBanner } from "@/components/claim/handover-banner";
import { SaveAndExit } from "@/components/claim/save-and-exit";
import { isFormStageId, type ClaimStageId } from "@/lib/claim/stages";
import { stageHeading, stageSummary } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";

type JourneyShellProps = {
  currentStageId: ClaimStageId;
  heading?: string;
  summary?: string;
  children: ReactNode;
  showNavigation?: boolean;
};

export function JourneyShell({
  currentStageId,
  heading,
  summary,
  children,
  showNavigation = false,
}: JourneyShellProps) {
  const { locale } = useCopy();
  const title = stageHeading(locale, currentStageId);
  const lead = stageSummary(locale, currentStageId);
  void heading;
  void summary;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <ClaimProgress currentStageId={currentStageId} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section
          aria-labelledby="stage-heading"
          className="border-border bg-card space-y-8 rounded-2xl border p-6 sm:p-8"
        >
          <div className="space-y-3">
            <h1
              id="stage-heading"
              className="text-foreground text-3xl font-semibold tracking-tight"
            >
              {title}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-base leading-relaxed">{lead}</p>
          </div>
          <div>{children}</div>
          {isFormStageId(currentStageId) ? (
            <div className="space-y-6">
              <HandoverBanner />
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <GetHumanHelp />
                <SaveAndExit stageId={currentStageId} />
              </div>
            </div>
          ) : null}
          {showNavigation ? (
            <ClaimNavigation currentStageId={currentStageId} />
          ) : null}
        </section>
        <div className="hidden lg:block">
          <AssistantPanel variant="sidebar" />
        </div>
      </div>
    </div>
  );
}
