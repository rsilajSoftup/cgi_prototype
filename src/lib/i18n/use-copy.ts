"use client";

import { usePreferences } from "@/components/providers/preferences-provider";
import { ta, type AppKey } from "@/lib/i18n/app";
import { t, type UiKey } from "@/lib/i18n/ui";
import type { Locale } from "@/lib/i18n/config";

export function useCopy() {
  const { preferences } = usePreferences();
  const locale = preferences.locale;

  return {
    locale,
    a: (key: AppKey) => ta(locale, key),
    u: (key: UiKey) => t(locale, key),
  };
}

export function useLocale(): Locale {
  return usePreferences().preferences.locale;
}
