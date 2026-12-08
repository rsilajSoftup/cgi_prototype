"use client";

import { useSearchParams } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { SAMPLE_CLAIM } from "@/lib/data/sample-claim";
import { incidentTypeOptions, localizedOptionLabel } from "@/lib/claim/options";
import { formatTotals } from "@/lib/claim/totals";
import { cn } from "@/lib/utils";
import { useFormContext } from "react-hook-form";
import { useCopy } from "@/lib/i18n/use-copy";
import type { ClaimDraft } from "@/lib/validation/schemas";

export function TrackDetails() {
  const { a, locale } = useCopy();
  const searchParams = useSearchParams();
  const justSubmitted = searchParams.get("submitted") === "1";
  const { submission } = useClaimFormContext();
  const { getValues } = useFormContext<ClaimDraft>();
  const values = getValues();
  const usingSubmission = Boolean(submission);

  const reference = submission?.reference ?? SAMPLE_CLAIM.reference;
  const submittedOn = submission?.submittedOn ?? SAMPLE_CLAIM.submittedOn;
  const claimantName = usingSubmission
    ? `${values.firstName} ${values.lastName}`.trim() || a("demoClaimant")
    : SAMPLE_CLAIM.claimantName;
  const policyNumber = usingSubmission
    ? values.policyNumber || a("notProvided")
    : SAMPLE_CLAIM.policyNumber;
  const claimType = usingSubmission
    ? localizedOptionLabel(locale, incidentTypeOptions(locale), values.incidentType) ||
      a("healthClaimFallback")
    : a("sampleClaimType");
  const amountClaimed = usingSubmission
    ? formatTotals(values.expenses, locale)
    : SAMPLE_CLAIM.amountClaimed;

  const timeline = [
    { title: a("tlReceived"), description: a("tlReceivedBody"), date: a("tlReceivedDate"), id: "received" },
    { title: a("tlReview"), description: a("tlReviewBody"), date: a("tlReviewDate"), id: "under-review" },
    { title: a("tlInfo"), description: a("tlInfoBody"), date: a("notRequired"), id: "information-needed" },
    { title: a("tlDecision"), description: a("tlDecisionBody"), date: a("notStarted"), id: "decision-pending" },
    { title: a("tlPaid"), description: a("tlPaidBody"), date: a("notStarted"), id: "paid" },
  ] as const;

  return (
    <div className="space-y-8">
      {justSubmitted ? (
        <p
          role="status"
          className="bg-secondary text-secondary-foreground rounded-lg px-4 py-3 text-base font-medium leading-relaxed"
        >
          {a("claimSubmittedSuccess")}
        </p>
      ) : null}
      <p className="text-muted-foreground text-sm leading-relaxed">
        {usingSubmission ? a("trackUsingYours") : a("trackSample")}
      </p>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-sm">{a("claimReference")}</dt>
          <dd className="text-foreground text-base font-medium">{reference}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{a("submitted")}</dt>
          <dd className="text-foreground text-base font-medium">{submittedOn}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{a("trackClaimant")}</dt>
          <dd className="text-foreground text-base font-medium">{claimantName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{a("labelPolicy")}</dt>
          <dd className="text-foreground text-base font-medium">{policyNumber}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{a("trackClaimType")}</dt>
          <dd className="text-foreground text-base font-medium">{claimType}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{a("trackAmount")}</dt>
          <dd className="text-foreground text-base font-medium">{amountClaimed}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-medium">{a("currentStatus")}</p>
        <Badge className="h-7 px-3 text-sm">{a("statusUnderReview")}</Badge>
      </div>
      <ol className="space-y-4" aria-label={a("timeline")}>
        {timeline.map((event, index) => {
          const isCurrent = event.id === SAMPLE_CLAIM.currentStatus;

          return (
            <li
              key={event.id}
              aria-current={isCurrent ? "step" : undefined}
              className={cn(
                "border-border rounded-xl border p-4",
                isCurrent && "border-primary border-2 bg-accent/60",
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold">
                  {index + 1}. {event.title}
                </h2>
                <p className="text-muted-foreground text-sm">{event.date}</p>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{event.description}</p>
              {isCurrent ? (
                <p className="text-primary mt-2 text-sm font-medium">{a("currentSimulated")}</p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
