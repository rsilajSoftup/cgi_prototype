"use client";

import { MessageCircleQuestion, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { SuggestionCard } from "@/components/claim/suggestion-card";
import { VoiceTranscript } from "@/components/claim/voice-transcript";
import { useAssistant } from "@/components/providers/assistant-provider";
import { usePreferences } from "@/components/providers/preferences-provider";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/ui";
import { useDialogFocus } from "@/lib/a11y/use-dialog-focus";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

type AssistantPanelProps = {
  variant?: "sidebar" | "overlay";
  className?: string;
};

export function AssistantPanel({ variant = "sidebar", className }: AssistantPanelProps) {
  const titleId = useId();
  const liveId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { preferences, updatePreferences } = usePreferences();
  const {
    open,
    setOpen,
    messages,
    suggestions,
    loading,
    send,
    skipFollowUp,
    activeFollowUp,
  } = useAssistant();
  const copy = (key: Parameters<typeof t>[1]) => t(preferences.locale, key);
  const [draft, setDraft] = useState("");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const simplified = preferences.simplifiedLayout;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, loading]);

  const closeOverlay = useCallback(() => setOpen(false), [setOpen]);
  useDialogFocus(open && variant === "overlay", overlayRef, closeOverlay);

  if (variant === "sidebar") {
    return (
      <aside
        aria-labelledby={titleId}
        className={cn(
          "border-border bg-accent text-accent-foreground hidden h-fit space-y-3 rounded-2xl border p-6 lg:block",
          className,
        )}
      >
        <h2 id={titleId} className="text-lg font-semibold">
          {copy("aiAssistant")}
        </h2>
        <p className="text-sm leading-relaxed">{copy("aiOptional")}</p>
        <Button type="button" size="xl" onClick={() => setOpen(true)}>
          {copy("openAssistant")}
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link href="/claim/handover">{copy("getHumanHelp")}</Link>
        </Button>
      </aside>
    );
  }

  if (!open) return null;

  const pending = suggestions.filter((item) => item.status === "pending");
  const chips = [
    { intent: "explain" as const, label: copy("suggestedExplain") },
    { intent: "describe-help" as const, label: copy("suggestedDescribe") },
    { intent: "missing" as const, label: copy("suggestedMissing") },
    { intent: "resume" as const, label: copy("suggestedResume") },
    { intent: "documents" as const, label: copy("suggestedDocuments") },
    { intent: "handover" as const, label: copy("suggestedHandover") },
  ].slice(0, simplified ? 2 : 6);

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[80]">
      <div
        className="absolute inset-0 bg-foreground/40"
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
      <div
        id="assistant-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "border-border bg-card text-card-foreground absolute inset-0 flex h-dvh max-h-dvh flex-col border shadow-lg",
          "md:inset-y-0 md:right-0 md:left-auto md:h-full md:w-full md:max-w-md md:border-y-0 md:border-r-0",
          className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-2 border-b p-4">
          <div className="flex items-center gap-2">
            <MessageCircleQuestion className="size-5 shrink-0" aria-hidden="true" />
            <h2 id={titleId} className="text-lg font-semibold">
              {copy("aiAssistant")}
            </h2>
          </div>
          <Button
            ref={closeRef}
            type="button"
            variant="ghost"
            size="icon-lg"
            className="min-h-11 min-w-11"
            aria-label={copy("closeAssistant")}
            onClick={() => setOpen(false)}
          >
            <X />
          </Button>
        </div>

        {!preferences.aiEnabled ? (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            <h3 className="text-base font-semibold">{copy("aiOffTitle")}</h3>
            <p className="text-sm leading-relaxed">{copy("aiOffBody")}</p>
            <Button type="button" size="xl" onClick={() => updatePreferences({ aiEnabled: true })}>
              {copy("turnOnAi")}
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="/claim/handover" onClick={() => setOpen(false)}>
                {copy("getHumanHelp")}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" ref={listRef}>
              <p className="text-muted-foreground text-sm leading-relaxed">{copy("aiOptional")}</p>
              <details className="border-border rounded-lg border px-3 py-2">
                <summary className="focus-visible:ring-ring min-h-11 cursor-pointer text-sm font-medium focus-visible:ring-3 focus-visible:outline-none">
                  {copy("aiLimitsTitle")}
                </summary>
                <div className="mt-2 space-y-2 text-sm leading-relaxed">
                  <p>{copy("aiCanHelp")}</p>
                  <p>{copy("aiCannot")}</p>
                  <p>{copy("youRemainResponsible")}</p>
                  <p>{copy("disclaimer")}</p>
                </div>
              </details>
              <div className="space-y-3" aria-live="polite" aria-relevant="additions" id={liveId}>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm leading-relaxed",
                      message.role === "assistant"
                        ? "bg-muted text-foreground"
                        : "bg-primary text-primary-foreground ml-6",
                    )}
                  >
                    {message.role === "assistant" ? (
                      <p className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">
                        {copy("generatedByAi")}
                      </p>
                    ) : null}
                    <p>{message.text}</p>
                    {message.role === "assistant" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-2 min-h-11"
                        onClick={() => {
                          if (speakingId === message.id) {
                            stopSpeaking();
                            setSpeakingId(null);
                          } else {
                            speak(message.text, preferences.locale);
                            setSpeakingId(message.id);
                          }
                        }}
                      >
                        {speakingId === message.id ? (
                          <VolumeX data-icon="inline-start" />
                        ) : (
                          <Volume2 data-icon="inline-start" />
                        )}
                        {speakingId === message.id ? copy("stopListening") : copy("listen")}
                      </Button>
                    ) : null}
                    {message.suggestionId
                      ? suggestions
                          .filter((item) => item.id === message.suggestionId)
                          .map((item) => <SuggestionCard key={item.id} suggestion={item} />)
                      : null}
                  </div>
                ))}
                {loading ? (
                  <p className="text-sm" role="status">
                    …
                  </p>
                ) : null}
              </div>

              {activeFollowUp ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button type="button" variant="outline" size="xl" onClick={() => skipFollowUp()}>
                    {copy("skipQuestion")}
                  </Button>
                  {!simplified ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="xl"
                      onClick={() => skipFollowUp(copy("notSure"))}
                    >
                      {copy("notSure")}
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {pending.length > 0 && !messages.some((item) => item.suggestionId) ? (
                <div className="space-y-2">
                  {pending.map((item) => (
                    <SuggestionCard key={item.id} suggestion={item} />
                  ))}
                </div>
              ) : null}
            </div>

            <div className="shrink-0 space-y-3 border-t p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <Button asChild variant="outline" size="xl" className="w-full">
                <Link href="/claim/handover" onClick={() => setOpen(false)}>
                  {copy("getHumanHelp")}
                </Link>
              </Button>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {chips.map((chip) => (
                  <Button
                    key={chip.intent}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-11 shrink-0"
                    onClick={() => void send(chip.intent)}
                  >
                    {chip.label}
                  </Button>
                ))}
              </div>

              <form
                className="flex flex-col gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const text = draft.trim();
                  if (!text) return;
                  const intent = activeFollowUp ? "follow-up-answer" : "chat";
                  void send(intent, { userMessage: text });
                  setDraft("");
                }}
              >
                <label className="sr-only" htmlFor={`${titleId}-ask`}>
                  {copy("askPlaceholder")}
                </label>
                <textarea
                  id={`${titleId}-ask`}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={copy("askPlaceholder")}
                  rows={2}
                  className="border-input bg-background min-h-16 w-full rounded-lg border px-3 py-2 text-base"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <VoiceTranscript
                    compact
                    onAccept={(text) => {
                      setDraft((current) => (current ? `${current} ${text}` : text));
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="min-h-11"
                    onClick={() => {
                      stopSpeaking();
                      updatePreferences({ aiEnabled: false });
                    }}
                  >
                    {copy("turnOffAi")}
                  </Button>
                  <Button type="submit" size="xl" className="ms-auto" disabled={loading}>
                    {copy("send")}
                  </Button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
