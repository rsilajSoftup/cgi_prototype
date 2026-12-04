"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { SelectField, TextAreaField, TextField, WhyNote } from "@/components/form/field";
import { StepForm } from "@/components/form/step-form";
import { Button } from "@/components/ui/button";
import { treatmentTypeOptions, treatmentUrgencyOptions } from "@/lib/claim/options";
import { fill } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import { emptyTreatment, type ClaimDraft } from "@/lib/validation/schemas";

function PrefillTreatmentFromIncident() {
  const { getValues, setValue, watch } = useFormContext<ClaimDraft>();
  const incidentDate = watch("incidentDate");
  const country = watch("treatmentCountry");

  useEffect(() => {
    if (incidentDate && !getValues("treatments.0.date")) {
      setValue("treatments.0.date", incidentDate, { shouldDirty: false });
    }
    if (country && !getValues("treatments.0.country")) {
      setValue("treatments.0.country", country, { shouldDirty: false });
    }
  }, [country, getValues, incidentDate, setValue]);

  return null;
}

export function TreatmentStep() {
  const { a, locale } = useCopy();
  const { control } = useFormContext<ClaimDraft>();
  const { fields, append, remove } = useFieldArray({ control, name: "treatments" });

  return (
    <StepForm stageId="treatment">
      <PrefillTreatmentFromIncident />
      <WhyNote>{a("whyTreatment")}</WhyNote>
      <div className="space-y-8">
        {fields.map((field, index) => (
          <fieldset
            key={field.id}
            className="border-border space-y-6 rounded-xl border p-4 sm:p-5"
          >
            <legend className="text-foreground px-1 text-base font-semibold">
              {fill(a("treatmentN"), { n: index + 1 })}
            </legend>
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField
                name={`treatments.${index}.providerName`}
                label={a("providerName")}
                required
                className="sm:col-span-2"
                explainKey="treatmentCountry"
              />
              <TextField
                name={`treatments.${index}.country`}
                label={a("treatmentCountryShort")}
                required
              />
              <TextField
                name={`treatments.${index}.location`}
                label={a("treatmentLocation")}
                required
              />
              <TextField
                name={`treatments.${index}.date`}
                label={a("treatmentDate")}
                type="date"
                required
                hint={index === 0 ? a("datePrefillHint") : undefined}
              />
              <SelectField
                name={`treatments.${index}.type`}
                label={a("treatmentType")}
                required
                options={treatmentTypeOptions(locale)}
              />
              <SelectField
                name={`treatments.${index}.urgency`}
                label={a("treatmentUrgency")}
                required
                options={treatmentUrgencyOptions(locale)}
                className="sm:col-span-2"
              />
              <TextAreaField
                name={`treatments.${index}.details`}
                label={a("treatmentDetails")}
                className="sm:col-span-2"
                rows={3}
              />
            </div>
            {fields.length > 1 ? (
              <Button type="button" variant="outline" size="xl" onClick={() => remove(index)}>
                <Trash2 data-icon="inline-start" />
                {fill(a("removeTreatment"), { n: index + 1 })}
              </Button>
            ) : null}
          </fieldset>
        ))}
        <Button type="button" variant="secondary" size="xl" onClick={() => append(emptyTreatment())}>
          <Plus data-icon="inline-start" />
          {a("addTreatment")}
        </Button>
      </div>
    </StepForm>
  );
}
