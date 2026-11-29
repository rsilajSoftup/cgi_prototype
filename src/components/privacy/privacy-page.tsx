"use client";

import Link from "next/link";

import { DataControls } from "@/components/privacy/data-controls";
import { usePreferences } from "@/components/providers/preferences-provider";
import { useCopy } from "@/lib/i18n/use-copy";

export function PrivacyPage() {
  const { a } = useCopy();
  const { preferences } = usePreferences();
  const short = preferences.simplifiedLayout;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-4">
        <h1 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
          {a("privacyTitle")}
        </h1>
        <p role="note" className="bg-secondary text-secondary-foreground rounded-lg px-4 py-3 text-base leading-relaxed">
          {a("privacyPrototype")}
        </p>
        <p className="text-muted-foreground text-base leading-relaxed">{a("privacyLead")}</p>
      </header>

      <section className="space-y-3" aria-labelledby="privacy-ask-heading">
        <h2 id="privacy-ask-heading" className="text-xl font-semibold">
          {a("privacyAskTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyAskBody")}</p>
        {short ? null : <p className="text-muted-foreground text-base leading-relaxed">{a("privacyAskWhy")}</p>}
      </section>

      <section className="space-y-3" aria-labelledby="privacy-use-heading">
        <h2 id="privacy-use-heading" className="text-xl font-semibold">
          {a("privacyUseTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyUseBody")}</p>
      </section>

      <section className="space-y-3" aria-labelledby="privacy-docs-heading">
        <h2 id="privacy-docs-heading" className="text-xl font-semibold">
          {a("privacyDocsTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyDocsBody")}</p>
      </section>

      <section className="space-y-3" aria-labelledby="privacy-save-heading">
        <h2 id="privacy-save-heading" className="text-xl font-semibold">
          {a("privacySaveTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacySaveBody")}</p>
      </section>

      <section className="space-y-3" aria-labelledby="privacy-share-heading">
        <h2 id="privacy-share-heading" className="text-xl font-semibold">
          {a("privacyShareTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyShareBody")}</p>
      </section>

      <section className="space-y-3" aria-labelledby="privacy-ai-heading">
        <h2 id="privacy-ai-heading" className="text-xl font-semibold">
          {a("privacyAiTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyAiBody")}</p>
      </section>

      <section className="space-y-3" aria-labelledby="privacy-limits-heading">
        <h2 id="privacy-limits-heading" className="text-xl font-semibold">
          {a("privacyLimitsTitle")}
        </h2>
        <p className="text-base leading-relaxed">{a("privacyLimitsBody")}</p>
      </section>

      <DataControls />

      <p>
        <Link
          href="/"
          className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md font-medium underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
        >
          {a("navHome")}
        </Link>
      </p>
    </div>
  );
}
