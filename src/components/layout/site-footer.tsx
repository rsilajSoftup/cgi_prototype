"use client";

import Link from "next/link";

import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { useCopy } from "@/lib/i18n/use-copy";

export function SiteFooter() {
  const { a } = useCopy();

  return (
    <footer className="border-border bg-card mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md space-y-2">
          <p className="text-foreground text-sm font-semibold">{a("siteName")}</p>
          <p className="text-muted-foreground text-sm leading-relaxed">{a("footerAbout")}</p>
          <p className="text-muted-foreground text-sm leading-relaxed">{a("footerPrototype")}</p>
        </div>
        <div className="space-y-2">
          <p className="text-foreground text-sm font-semibold">{a("footerLanguages")}</p>
          <p className="text-muted-foreground text-sm">
            {SUPPORTED_LOCALES.map((locale) => LOCALE_LABELS[locale]).join(" · ")}
          </p>
          <p className="text-muted-foreground text-sm">{a("footerHint")}</p>
        </div>
        <nav aria-label={a("footerNav")}>
          <ul className="space-y-1 text-sm">
            <li>
              <Link
                href="/"
                className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
              >
                {a("navHome")}
              </Link>
            </li>
            <li>
              <Link
                href="/track"
                className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
              >
                {a("footerTrack")}
              </Link>
            </li>
            <li>
              <Link
                href="/privacy"
                className="text-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:outline-none"
              >
                {a("footerPrivacy")}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
