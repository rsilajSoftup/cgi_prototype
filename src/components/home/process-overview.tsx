"use client";

import { FORM_STAGES } from "@/lib/claim/stages";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fill, stageSummary, stageTitle } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";

export function ProcessOverview() {
  const { a, locale } = useCopy();

  return (
    <section aria-labelledby="process-heading" className="space-y-6">
      <div className="space-y-2">
        <h2 id="process-heading" className="text-2xl font-semibold tracking-tight">
          {a("homeProcess")}
        </h2>
        <p className="text-muted-foreground max-w-2xl text-base leading-relaxed">
          {a("homeProcessLead")}
        </p>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {FORM_STAGES.map((stage) => (
          <li key={stage.id}>
            <Card className="h-full border-border bg-card shadow-none">
              <CardHeader>
                <p className="text-primary text-sm font-semibold">
                  {fill(a("homeStage"), { n: stage.number })}
                </p>
                <CardTitle className="text-lg">{stageTitle(locale, stage.id)}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {stageSummary(locale, stage.id)}
                </CardDescription>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
