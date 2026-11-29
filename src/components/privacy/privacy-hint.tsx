"use client";

import { useCopy } from "@/lib/i18n/use-copy";
import type { AppKey } from "@/lib/i18n/app";

export function PrivacyHint({
  topic,
}: {
  topic: "contact" | "bank" | "health" | "documents" | "local";
}) {
  const { a } = useCopy();
  const summaryKey: AppKey =
    topic === "contact"
      ? "whoSeeContact"
      : topic === "bank"
        ? "whoSeeBank"
        : topic === "health"
          ? "whoSeeHealth"
          : topic === "documents"
            ? "whoSeeDocuments"
            : "whoSeeLocal";
  const extraKey: AppKey =
    topic === "contact"
      ? "whoSeeContactMore"
      : topic === "bank"
        ? "whoSeeBankMore"
        : topic === "health"
          ? "whoSeeHealthMore"
          : topic === "documents"
            ? "whoSeeDocumentsMore"
            : "whoSeeLocalMore";

  return (
    <details className="text-muted-foreground">
      <summary className="focus-visible:ring-ring inline-flex min-h-11 cursor-pointer items-center rounded-md text-sm underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none">
        {a("whoCanSee")} {a(summaryKey)}
      </summary>
      <p className="mt-2 text-sm leading-relaxed">{a(extraKey)}</p>
    </details>
  );
}
