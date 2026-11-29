"use client";

import { Settings2, X } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";

import { usePreferences } from "@/components/providers/preferences-provider";
import { Button } from "@/components/ui/button";
import { useDialogFocus } from "@/lib/a11y/use-dialog-focus";
import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/ui";
import type { ContrastPreference, TextSize } from "@/lib/preferences/types";

export function AccessibilitySettings() {
  const { preferences, updatePreferences, resetPreferences } = usePreferences();
  const copy = (key: Parameters<typeof t>[1]) => t(preferences.locale, key);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(open, panelRef, close);

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        size="xl"
        className="max-md:min-w-11 max-md:px-3"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="accessibility-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Settings2 data-icon="inline-start" />
        <span className="max-md:sr-only">{copy("accessibility")}</span>
      </Button>
      {open ? (
        <>
        <div
          className="fixed inset-0 z-50 bg-foreground/40"
          aria-hidden="true"
          onClick={close}
        />
        <div
          ref={panelRef}
          id="accessibility-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="border-border bg-card fixed top-20 right-4 left-4 z-60 mt-0 max-h-[calc(100dvh-6rem)] w-auto space-y-4 overflow-y-auto rounded-xl border p-4 shadow-lg sm:left-auto sm:w-[24rem]"
        >
          <div className="flex items-start justify-between gap-2">
            <h2 id={titleId} className="text-lg font-semibold">
              {copy("accessibilityTitle")}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              className="min-h-11 min-w-11"
              aria-label={copy("closeSettings")}
              onClick={close}
            >
              <X />
            </Button>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">{copy("settingsNoDisclose")}</p>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{copy("language")}</legend>
            <div className="flex flex-wrap gap-2">
              {SUPPORTED_LOCALES.map((locale) => (
                <Button
                  key={locale}
                  type="button"
                  size="xl"
                  variant={preferences.locale === locale ? "default" : "outline"}
                  aria-pressed={preferences.locale === locale}
                  onClick={() => updatePreferences({ locale })}
                >
                  {LOCALE_LABELS[locale]}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{copy("textSize")}</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["md", "sizeMd"],
                  ["lg", "sizeLg"],
                  ["xl", "sizeXl"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="xl"
                  variant={preferences.textSize === value ? "default" : "outline"}
                  aria-pressed={preferences.textSize === value}
                  onClick={() => updatePreferences({ textSize: value as TextSize })}
                >
                  {copy(label)}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{copy("contrast")}</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["default", "contrastDefault"],
                  ["high", "contrastHigh"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="xl"
                  variant={preferences.contrast === value ? "default" : "outline"}
                  aria-pressed={preferences.contrast === value}
                  onClick={() =>
                    updatePreferences({ contrast: value as ContrastPreference })
                  }
                >
                  {copy(label)}
                </Button>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-primary"
              checked={preferences.colorBlindFriendly}
              onChange={(event) =>
                updatePreferences({ colorBlindFriendly: event.target.checked })
              }
            />
            <span>
              {copy("colorBlind")}
              <span className="text-muted-foreground mt-1 block">{copy("colorBlindHelp")}</span>
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-primary"
              checked={preferences.simplifiedLayout}
              onChange={(event) =>
                updatePreferences({ simplifiedLayout: event.target.checked })
              }
            />
            <span>
              {copy("simplified")}
              <span className="text-muted-foreground mt-1 block">
                {copy("simplifiedHelp")}
              </span>
            </span>
          </label>
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-primary"
              checked={preferences.aiEnabled}
              onChange={(event) => updatePreferences({ aiEnabled: event.target.checked })}
            />
            <span>
              {copy("aiAssistant")}
              <span className="text-muted-foreground mt-1 block">{copy("aiOffBody")}</span>
            </span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" size="xl" onClick={() => resetPreferences()}>
              {copy("resetSettings")}
            </Button>
            <Button type="button" variant="outline" size="xl" onClick={close}>
              {copy("cancel")}
            </Button>
          </div>
        </div>
        </>
      ) : null}
    </div>
  );
}
