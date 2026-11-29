"use client";

import { TextField, WhyNote } from "@/components/form/field";
import { PrivacyHint } from "@/components/privacy/privacy-hint";
import { StepForm } from "@/components/form/step-form";
import { useCopy } from "@/lib/i18n/use-copy";

export function ReimbursementStep() {
  const { a } = useCopy();

  return (
    <StepForm stageId="reimbursement">
      <WhyNote>{a("whyReimbursement")}</WhyNote>
      <PrivacyHint topic="bank" />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="accountHolder"
          label={a("accountHolder")}
          required
          autoComplete="off"
          className="sm:col-span-2"
        />
        <TextField
          name="iban"
          label={a("iban")}
          required
          autoComplete="off"
          placeholder="FI2112345600000785"
          hint={a("ibanHint")}
          className="sm:col-span-2"
          explainKey="iban"
        />
        <TextField
          name="bic"
          label={a("bic")}
          autoComplete="off"
          hint={a("bicHint")}
        />
        <TextField
          name="bankCountry"
          label={a("bankCountry")}
          required
          placeholder={a("countryPlaceholder")}
        />
      </div>
    </StepForm>
  );
}
