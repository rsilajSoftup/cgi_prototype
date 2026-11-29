"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/i18n/use-copy";

export function GetHumanHelp({
  variant = "outline",
  hint = true,
}: {
  variant?: "outline" | "default";
  hint?: boolean;
}) {
  const { a } = useCopy();

  return (
    <div className="flex flex-col gap-2 sm:items-start">
      <Button asChild variant={variant} size="xl">
        <Link href="/claim/handover">{a("getHumanHelp")}</Link>
      </Button>
      {hint ? (
        <p className="text-muted-foreground text-sm leading-relaxed">{a("humanHelpLead")}</p>
      ) : null}
    </div>
  );
}
