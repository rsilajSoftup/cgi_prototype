"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/i18n/use-copy";

export default function NotFound() {
  const { a } = useCopy();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{a("notFoundTitle")}</h1>
      <p className="text-muted-foreground leading-relaxed">{a("notFoundBody")}</p>
      <Button asChild size="xl" className="w-fit">
        <Link href="/">{a("backHome")}</Link>
      </Button>
    </div>
  );
}
