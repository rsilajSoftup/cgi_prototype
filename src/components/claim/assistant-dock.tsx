"use client";

import { MessageCircleQuestion } from "lucide-react";

import { AssistantPanel } from "@/components/claim/assistant-panel";
import { useAssistant } from "@/components/providers/assistant-provider";
import { usePreferences } from "@/components/providers/preferences-provider";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/ui";

export function AssistantDock() {
  const { open, setOpen } = useAssistant();
  const { preferences } = usePreferences();
  const copy = (key: Parameters<typeof t>[1]) => t(preferences.locale, key);

  return (
    <>
      {!open ? (
        <div className="fixed right-4 bottom-4 z-40 pb-[env(safe-area-inset-bottom)] md:hidden">
          <Button
            type="button"
            size="xl"
            className="shadow-lg"
            aria-expanded={open}
            aria-controls="assistant-panel"
            onClick={() => setOpen(true)}
          >
            <MessageCircleQuestion data-icon="inline-start" />
            {copy("openAssistant")}
          </Button>
        </div>
      ) : null}
      <AssistantPanel variant="overlay" />
    </>
  );
}

export function AssistantHeaderButton() {
  const { open, setOpen } = useAssistant();
  const { preferences } = usePreferences();
  const copy = (key: Parameters<typeof t>[1]) => t(preferences.locale, key);

  return (
    <Button
      type="button"
      variant={open ? "secondary" : "outline"}
      size="xl"
      className="max-md:min-w-11 max-md:px-3"
      aria-expanded={open}
      aria-controls="assistant-panel"
      onClick={() => setOpen(!open)}
    >
      <MessageCircleQuestion data-icon="inline-start" />
      <span className="max-md:sr-only">
        {open ? copy("closeAssistant") : copy("openAssistant")}
      </span>
    </Button>
  );
}
