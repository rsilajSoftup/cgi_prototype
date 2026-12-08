"use client";

import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { SelectField, TextField, WhyNote } from "@/components/form/field";
import { StepForm } from "@/components/form/step-form";
import { localDateISO } from "@/lib/claim/dates";
import { insuranceTypeOptions } from "@/lib/claim/options";
import { useCopy } from "@/lib/i18n/use-copy";
import type { ClaimDraft } from "@/lib/validation/schemas";

function DateDefaults() {
  const { getValues, setValue, watch } = useFormContext<ClaimDraft>();
  const incidentDate = watch("incidentDate");

  useEffect(() => {
    if (!getValues("claimDate")) {
      setValue("claimDate", localDateISO(), { shouldDirty: false });
    }
  }, [getValues, setValue]);

  useEffect(() => {
    if (incidentDate) {
      setValue("symptomDate", incidentDate, { shouldDirty: false });
    }
  }, [incidentDate, setValue]);

  return null;
}

export function InsuranceStep() {
  const { a, locale } = useCopy();

  return (
    <StepForm stageId="insurance">
      <DateDefaults />
      <WhyNote>{a("whyInsurance")}</WhyNote>
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="policyNumber"
          label={a("policyNumber")}
          required
          autoComplete="off"
          placeholder={a("policyPlaceholder")}
          hint={a("policyHint")}
          explainKey="policyNumber"
        />
        <SelectField
          name="insuranceType"
          label={a("insuranceType")}
          required
          hintSpacer
          options={insuranceTypeOptions(locale)}
          explainKey="insuranceType"
        />
        <TextField
          name="claimDate"
          label={a("claimDate")}
          type="date"
          required
          hint={a("claimDateHint")}
          explainKey="claimDate"
        />
        <TextField
          name="incidentDate"
          label={a("incidentDateField")}
          type="date"
          required
          explainKey="incidentDate"
        />
        <TextField
          name="treatmentCountry"
          label={a("treatmentCountry")}
          required
          className="sm:col-span-2"
          placeholder={a("countryPlaceholder")}
          explainKey="treatmentCountry"
        />
      </div>
    </StepForm>
  );
}
