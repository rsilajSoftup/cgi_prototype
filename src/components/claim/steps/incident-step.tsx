"use client";

import { IncidentAssist } from "@/components/claim/incident-assist";
import { RadioField, SelectField, TextAreaField, TextField, WhyNote } from "@/components/form/field";
import { PrivacyHint } from "@/components/privacy/privacy-hint";
import { StepForm } from "@/components/form/step-form";
import { incidentTypeOptions, yesNoOptions } from "@/lib/claim/options";
import { useCopy } from "@/lib/i18n/use-copy";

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
        <TextField
          name="symptomDate"
          label={a("symptomDate")}
          type="date"
          required
          explainKey="symptomDate"
        />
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
