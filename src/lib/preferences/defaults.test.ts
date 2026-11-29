import { describe, expect, it } from "vitest";

import { DEFAULT_PREFERENCES } from "@/lib/preferences/defaults";
import { ta } from "@/lib/i18n/app";
import { t } from "@/lib/i18n/ui";

describe("accessibility preferences", () => {
  it("defaults do not require disclosing a disability", () => {
    expect(DEFAULT_PREFERENCES).toMatchObject({
      locale: "en",
      textSize: "md",
      contrast: "default",
      simplifiedLayout: false,
      colorBlindFriendly: false,
      aiEnabled: true,
    });
  });

  it("exposes colour-blind, reset and continue-incomplete copy in FI, EN and SV", () => {
    for (const locale of ["en", "fi", "sv"] as const) {
      expect(t(locale, "colorBlind").length).toBeGreaterThan(8);
      expect(t(locale, "resetSettings").length).toBeGreaterThan(4);
      expect(t(locale, "settingsNoDisclose").length).toBeGreaterThan(20);
      expect(ta(locale, "continueIncomplete").length).toBeGreaterThan(8);
      expect(ta(locale, "stepCurrent")).toBeTruthy();
    }
  });
});
