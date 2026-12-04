"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import { RadioField, SelectField, TextField, WhyNote } from "@/components/form/field";
import { StepForm } from "@/components/form/step-form";
import { Button } from "@/components/ui/button";
import { currencyOptions, expenseTypeOptions, yesNoOptions } from "@/lib/claim/options";
import { fill } from "@/lib/i18n/app";
import { useCopy } from "@/lib/i18n/use-copy";
import { formatTotals } from "@/lib/claim/totals";
import { emptyExpense, type ClaimDraft } from "@/lib/validation/schemas";

function ExpenseTotal() {
  const { a, locale } = useCopy();
  const expenses = useWatch<ClaimDraft, "expenses">({ name: "expenses" });
  return (
    <div className="border-border bg-muted/40 rounded-xl border px-4 py-4">
      <p className="text-sm font-medium">{a("totalClaimed")}</p>
      <p className="text-foreground mt-1 text-2xl font-semibold">
        {formatTotals(expenses ?? [], locale)}
      </p>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{a("totalHint")}</p>
    </div>
  );
}

function PrefillExpenseDate() {
  const { getValues, setValue, watch } = useFormContext<ClaimDraft>();
  const incidentDate = watch("incidentDate");
  const treatmentDate = watch("treatments.0.date");

  useEffect(() => {
    if (getValues("expenses.0.date")) return;
    const source = treatmentDate || incidentDate;
    if (source) setValue("expenses.0.date", source, { shouldDirty: false });
  }, [getValues, incidentDate, setValue, treatmentDate]);

  return null;
}

export function ExpensesStep() {
  const { a, locale } = useCopy();
  const { control } = useFormContext<ClaimDraft>();
  const { fields, append, remove } = useFieldArray({ control, name: "expenses" });

  return (
    <StepForm stageId="expenses">
      <PrefillExpenseDate />
      <WhyNote>{a("whyExpenses")}</WhyNote>
      <div className="space-y-8">
        {fields.map((field, index) => (
          <fieldset
            key={field.id}
            className="border-border space-y-6 rounded-xl border p-4 sm:p-5"
          >
            <legend className="text-foreground px-1 text-base font-semibold">
              {fill(a("expenseN"), { n: index + 1 })}
            </legend>
            <div className="grid gap-6 sm:grid-cols-2">
              <SelectField
                name={`expenses.${index}.type`}
                label={a("expenseType")}
                required
                options={expenseTypeOptions(locale)}
              />
              <TextField
                name={`expenses.${index}.date`}
                label={a("expenseDate")}
                type="date"
                required
                hint={index === 0 ? a("datePrefillHint") : undefined}
              />
              <TextField
                name={`expenses.${index}.description`}
                label={a("expenseDescription")}
                required
                className="sm:col-span-2"
                explainKey="incidentDescription"
              />
              <TextField
                name={`expenses.${index}.amount`}
                label={a("amount")}
                required
                inputMode="decimal"
                placeholder="0.00"
              />
              <SelectField
                name={`expenses.${index}.currency`}
                label={a("currency")}
                required
                options={currencyOptions(locale)}
              />
              <RadioField
                name={`expenses.${index}.paid`}
                label={a("expensePaid")}
                required
                options={yesNoOptions(locale)}
                className="sm:col-span-2"
              />
            </div>
            {fields.length > 1 ? (
              <Button type="button" variant="outline" size="xl" onClick={() => remove(index)}>
                <Trash2 data-icon="inline-start" />
                {fill(a("removeExpense"), { n: index + 1 })}
              </Button>
            ) : null}
          </fieldset>
        ))}
        <Button type="button" variant="secondary" size="xl" onClick={() => append(emptyExpense())}>
          <Plus data-icon="inline-start" />
          {a("addExpense")}
        </Button>
        <ExpenseTotal />
      </div>
    </StepForm>
  );
}
