"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Button } from "@/components/ui/button";
import type { ClaimStageId } from "@/lib/claim/stages";
import { useCopy } from "@/lib/i18n/use-copy";

type ClaimNavigationProps = {
  currentStageId: ClaimStageId;
};

export function ClaimNavigation({ currentStageId }: ClaimNavigationProps) {
  const { resetClaim } = useClaimFormContext();
  const { a } = useCopy();

  if (currentStageId !== "track") {
    return null;
  }

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
      <Button asChild variant="outline" size="xl">
        <Link href="/">
          <ArrowLeft data-icon="inline-start" />
          {a("backHome")}
        </Link>
      </Button>
      <Button asChild size="xl">
        <Link href="/claim/insurance" onClick={() => resetClaim()}>
          {a("startAnother")}
        </Link>
      </Button>
    </div>
  );
}
