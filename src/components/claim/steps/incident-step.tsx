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

function SyncIncidentDate() {
  const { setValue, watch } = useFormContext<ClaimDraft>();
  const incidentDate = watch("incidentDate");

  useEffect(() => {
    if (incidentDate) {
      setValue("symptomDate", incidentDate, { shouldDirty: false });
    }
  }, [incidentDate, setValue]);

  return null;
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
        <SyncIncidentDate />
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
