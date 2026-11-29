"use client";

import Link from "next/link";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Progress } from "@/components/ui/progress";
import { FORM_STAGES, type ClaimStageId } from "@/lib/claim/stages";
import { fill, stageTitle } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import { cn } from "@/lib/utils";

type ClaimProgressProps = {
  currentStageId: ClaimStageId;
};

export function ClaimProgress({ currentStageId }: ClaimProgressProps) {
  const { a, locale } = useCopy();
  const { visitedSteps, submission } = useClaimFormContext();
  const currentIndex =
    currentStageId === "track"
      ? FORM_STAGES.length
      : FORM_STAGES.findIndex((stage) => stage.id === currentStageId);
  const safeIndex = Math.max(0, currentIndex);
  const currentStage = currentStageId === "track" ? undefined : FORM_STAGES[safeIndex];
  const percent = Math.round(
    (Math.min(safeIndex + 1, FORM_STAGES.length) / FORM_STAGES.length) * 100,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="text-foreground text-sm font-medium">
          {currentStageId === "track"
            ? a("submittedDemo")
            : fill(a("stepOf"), {
                n: currentStage?.number ?? 1,
                total: FORM_STAGES.length,
                title: currentStage ? stageTitle(locale, currentStage.id) : "",
              })}
        </p>
        <p className="text-muted-foreground text-sm">
          {fill(a("percentThrough"), { n: percent })}
        </p>
      </div>
      <Progress
        value={percent}
        className="h-2"
        aria-label={
          currentStageId === "track"
            ? a("submittedDemo")
            : fill(a("stepOf"), {
                n: currentStage?.number ?? 1,
                total: FORM_STAGES.length,
                title: currentStage ? stageTitle(locale, currentStage.id) : "",
              })
        }
      />
      <ol className="grid grid-cols-4 gap-1 sm:gap-2 xl:grid-cols-8">
        {FORM_STAGES.map((stage, index) => {
          const title = stageTitle(locale, stage.id);
          const isCurrent = stage.id === currentStageId;
          const isComplete = index < safeIndex || Boolean(submission);
          const canOpen =
            visitedSteps.includes(stage.id) || index <= safeIndex || Boolean(submission);
          const stateLabel = isCurrent
            ? a("stepCurrent")
            : isComplete
              ? a("stepDone")
              : a("stepNotStarted");
          const content = (
            <>
              <span
                data-step-state={isCurrent ? "current" : isComplete ? "complete" : "todo"}
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                  isCurrent && "bg-primary text-primary-foreground border-primary",
                  !isCurrent && isComplete && "border-primary bg-background text-primary",
                  !isCurrent && !isComplete && "border-border bg-muted text-muted-foreground",
                )}
              >
                {stage.number}
              </span>
              <span className="hidden leading-snug sm:inline" aria-hidden="true">
                {title}
              </span>
              <span className="sr-only">
                {title}. {stateLabel}
              </span>
            </>
          );

          return (
            <li key={stage.id}>
              {canOpen && !isCurrent ? (
                <Link
                  href={stage.href}
                  className="hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col items-center gap-1 rounded-md p-1 text-center text-sm font-medium focus-visible:ring-3 focus-visible:outline-none xl:flex-row xl:items-center xl:gap-2 xl:p-2 xl:text-left"
                >
                  {content}
                </Link>
              ) : (
                <div
                  className="flex min-h-11 flex-col items-center gap-1 rounded-md p-1 text-center text-sm xl:flex-row xl:items-center xl:gap-2 xl:p-2 xl:text-left"
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
