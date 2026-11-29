"use client";

import Link from "next/link";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { useCopy } from "@/lib/i18n/use-copy";

export function HandoverBanner() {
  const { a } = useCopy();
  const { handover } = useClaimFormContext();

  if (handover?.status !== "requested") return null;

  return (
    <div
      role="status"
      className="border-border bg-secondary text-secondary-foreground space-y-2 rounded-xl border px-4 py-3"
    >
      <p className="text-sm font-medium">{a("helpConfirmationStatus")}</p>
      <p className="text-sm leading-relaxed">{a("helpBanner")}</p>
      {handover.reference ? (
        <p className="text-sm">
          {a("helpReference")}: <span className="font-medium">{handover.reference}</span>
        </p>
      ) : null}
      <Link
        href="/claim/handover"
        className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
      >
        {a("helpViewSummary")}
      </Link>
    </div>
  );
}
