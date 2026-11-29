"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useFormContext, type Path } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { useClaimFormContext } from "@/components/providers/claim-form-provider";
import {
  getAdjacentFormStages,
  type FormStageId,
} from "@/lib/claim/stages";
import { fill, stageTitle } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import { stepSchemas, type ClaimDraft } from "@/lib/validation/schemas";

type StepFormProps = {
  stageId: FormStageId;
  children: ReactNode;
};

export function StepForm({ stageId, children }: StepFormProps) {
  const router = useRouter();
  const { a, locale } = useCopy();
  const { getValues, setError, clearErrors, formState } = useFormContext<ClaimDraft>();
  const { markVisited } = useClaimFormContext();
  const { previous, next } = getAdjacentFormStages(stageId);
  const hasErrors = Object.keys(formState.errors).length > 0;
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    markVisited(stageId);
  }, [markVisited, stageId]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = getValues();
    const result = stepSchemas[stageId].safeParse(values);

    if (!result.success) {
      clearErrors();
      for (const issue of result.error.issues) {
        const path = issue.path.join(".") as Path<ClaimDraft>;
        if (!path) continue;
        setError(path, { type: "zod", message: issue.message });
      }
      window.requestAnimationFrame(() => {
        errorRef.current?.focus();
      });
      return;
    }

    if (!next) return;
    markVisited(next.id);
    router.push(next.href);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {hasErrors ? (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="text-destructive text-sm outline-none"
        >
          {a("formErrors")}
        </p>
      ) : null}
      {children}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button asChild variant="outline" size="xl">
          <Link href={previous?.href ?? "/"}>
            <ArrowLeft data-icon="inline-start" />
            {previous
              ? fill(a("backTo"), { title: stageTitle(locale, previous.id) })
              : a("backHome")}
          </Link>
        </Button>
        {next ? (
          <Button type="submit" size="xl">
            {fill(a("continueTo"), { title: stageTitle(locale, next.id) })}
            <ArrowRight data-icon="inline-end" />
          </Button>
        ) : null}
      </div>
      {next ? (
        <div className="space-y-2">
          <Button
            type="button"
            variant="ghost"
            size="xl"
            className="w-full sm:w-auto"
            onClick={() => {
              markVisited(next.id);
              router.push(next.href);
            }}
          >
            {a("continueIncomplete")}
          </Button>
          <p className="text-muted-foreground text-sm">{a("continueIncompleteHint")}</p>
        </div>
      ) : null}
    </form>
  );
}
