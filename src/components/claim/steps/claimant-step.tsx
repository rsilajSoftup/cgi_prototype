"use client";

import { SelectField, TextField, WhyNote } from "@/components/form/field";
import { PrivacyHint } from "@/components/privacy/privacy-hint";
import { StepForm } from "@/components/form/step-form";
import { relationshipOptions } from "@/lib/claim/options";
import { useCopy } from "@/lib/i18n/use-copy";

export function ClaimantStep() {
  const { a, locale } = useCopy();

  return (
    <StepForm stageId="claimant">
      <WhyNote>{a("whyClaimant")}</WhyNote>
      <PrivacyHint topic="contact" />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField name="firstName" label={a("firstName")} required autoComplete="given-name" />
        <TextField name="lastName" label={a("lastName")} required autoComplete="family-name" />
        <TextField name="dateOfBirth" label={a("dateOfBirth")} type="date" required />
        <TextField
          name="email"
          label={a("email")}
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
        />
        <TextField
          name="phone"
          label={a("phone")}
          type="tel"
          required
          autoComplete="tel"
          placeholder="+358 40 000 0000"
        />
        <SelectField
          name="relationship"
          label={a("relationship")}
          required
          options={relationshipOptions(locale)}
        />
        <TextField
          name="address"
          label={a("address")}
          required
          autoComplete="street-address"
          className="sm:col-span-2"
        />
        <TextField name="postalCode" label={a("postalCode")} required autoComplete="postal-code" />
        <TextField name="city" label={a("city")} required autoComplete="address-level2" />
      </div>
    </StepForm>
  );
}
