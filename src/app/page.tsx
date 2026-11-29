"use client";

import { Suspense } from "react";
import { ArrowRight, CircleCheck, FileText, Lock } from "lucide-react";
import Link from "next/link";

import { SavedClaimCard } from "@/components/home/saved-claim-card";
import { ProcessOverview } from "@/components/home/process-overview";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/i18n/use-copy";

export default function HomePage() {
  const { a } = useCopy();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)] lg:items-start">
        <div className="space-y-6">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">
            {a("homeEyebrow")}
          </p>
          <h1 className="text-foreground max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {a("homeTitle")}
          </h1>
          <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed">
            {a("homeLead")}
          </p>
          <p
            role="note"
            className="bg-secondary text-secondary-foreground max-w-2xl rounded-lg px-4 py-3 text-sm leading-relaxed"
          >
            {a("homePrototype")}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="xl">
              <Link href="/claim/insurance">
                {a("navStart")}
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="#saved-claim-heading">{a("continueClaim")}</Link>
            </Button>
          </div>
          <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link
              href="/track"
              className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {a("homeViewDemo")}
            </Link>
            <Link
              href="/claim/handover"
              className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {a("getHumanHelp")}
            </Link>
            <Link
              href="/privacy"
              className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {a("navPrivacy")}
            </Link>
          </p>
        </div>
        <aside
          aria-labelledby="reassurance-heading"
          className="border-border bg-card space-y-4 rounded-2xl border p-6"
        >
          <h2 id="reassurance-heading" className="text-lg font-semibold">
            {a("homeEasy")}
          </h2>
          <ul className="space-y-4 text-sm leading-relaxed">
            <li className="flex gap-3">
              <CircleCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>{a("homePoint1")}</span>
            </li>
            <li className="flex gap-3">
              <FileText className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>{a("homePoint2")}</span>
            </li>
            <li className="flex gap-3">
              <Lock className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>{a("homePoint3")}</span>
            </li>
          </ul>
        </aside>
      </section>
      <Suspense
        fallback={
          <p className="text-muted-foreground text-sm" role="status">
            {a("loadingStage")}
          </p>
        }
      >
        <SavedClaimCard />
      </Suspense>
      <ProcessOverview />
    </div>
  );
}
