"use client";

import { useCopy } from "@/lib/i18n/use-copy";

export function SkipLink() {
  const { a } = useCopy();

  return (
    <a
      href="#main-content"
      className="bg-primary text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-3 focus:text-sm focus:font-medium"
    >
      {a("skipToMain")}
    </a>
  );
}
