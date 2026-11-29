"use client";

import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import { Button } from "@/components/ui/button";
import type { FormStageId } from "@/lib/claim/stages";
import { useCopy } from "@/lib/i18n/use-copy";

export function SaveAndExit({ stageId }: { stageId: FormStageId }) {
  const { a } = useCopy();
  const { saveClaim } = useClaimFormContext();

  return (
    <div className="flex flex-col gap-2 sm:items-start">
      <Button
        type="button"
        variant="outline"
        size="xl"
        onClick={() => {
          const saved = saveClaim(stageId);
          if (!saved) {
            window.location.assign("/?saveError=1");
            return;
          }
          window.location.assign("/?saved=1");
        }}
      >
        {a("saveAndExit")}
      </Button>
      <p className="text-muted-foreground text-sm">{a("saveIncompleteHint")}</p>
    </div>
  );
}
