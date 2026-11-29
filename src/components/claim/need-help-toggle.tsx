"use client";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { usePreferences } from "@/components/providers/preferences-provider";
import { useCopy } from "@/lib/i18n/use-copy";
import { cn } from "@/lib/utils";

export function NeedHelpToggle({ fieldId }: { fieldId: string }) {
  const { a } = useCopy();
  const { preferences } = usePreferences();
  const { unclearFieldIds, toggleUnclearField } = useClaimFormContext();
  if (preferences.simplifiedLayout) return null;
  const marked = unclearFieldIds.includes(fieldId);

  return (
    <button
      type="button"
      className={cn(
        "focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md px-1 text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none",
        marked ? "text-foreground" : "text-primary",
      )}
      aria-pressed={marked}
      onClick={() => toggleUnclearField(fieldId)}
    >
      {marked ? a("helpMarkedUnclear") : a("helpMarkUnclear")}
    </button>
  );
}
