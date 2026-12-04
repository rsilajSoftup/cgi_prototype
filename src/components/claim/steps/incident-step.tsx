"use client";

import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { IncidentAssist } from "@/components/claim/incident-assist";
import { RadioField, SelectField, TextAreaField, WhyNote } from "@/components/form/field";
import { PrivacyHint } from "@/components/privacy/privacy-hint";
import { StepForm } from "@/components/form/step-form";
import { incidentTypeOptions, yesNoOptions } from "@/lib/claim/options";
import { useCopy } from "@/lib/i18n/use-copy";
import type { ClaimDraft } from "@/lib/validation/schemas";

function ReuseIncidentDate() {
  const { a } = useCopy();
  const { getValues, setValue, watch } = useFormContext<ClaimDraft>();
  const incidentDate = watch("incidentDate");

  useEffect(() => {
    if (incidentDate) {
      setValue("symptomDate", incidentDate, { shouldDirty: false });
    }
  }, [incidentDate, setValue]);

  const shown = incidentDate || getValues("incidentDate");
  if (!shown) return null;

  return (
    <p className="text-muted-foreground text-sm leading-relaxed">
      {a("incidentDateField")}: <span className="text-foreground font-medium">{shown}</span>.{" "}
      {a("incidentDateAlready")}
    </p>
  );
}

export function IncidentStep() {
  const { a, locale } = useCopy();

  return (
    <StepForm stageId="incident">
      <WhyNote>{a("whyIncident")}</WhyNote>
      <PrivacyHint topic="health" />
      <div className="grid gap-6">
        <SelectField
          name="incidentType"
          label={a("incidentType")}
          required
          options={incidentTypeOptions(locale)}
          explainKey="incidentDescription"
        />
        <ReuseIncidentDate />
        <TextAreaField
          name="incidentDescription"
          label={a("incidentDescription")}
          required
          placeholder={a("incidentPlaceholder")}
          hint={a("incidentHint")}
          explainKey="incidentDescription"
        />
        <IncidentAssist />
        <RadioField
          name="medicalAssistance"
          label={a("medicalAssistance")}
          required
          options={yesNoOptions(locale)}
          explainKey="incidentDescription"
        />
        <TextAreaField
          name="additionalIncidentInfo"
          label={a("additionalIncident")}
          rows={4}
          hint={a("additionalIncidentHint")}
        />
      </div>
    </StepForm>
  );
}
