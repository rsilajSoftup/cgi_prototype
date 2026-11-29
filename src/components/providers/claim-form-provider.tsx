"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { isFormStageId, type FormStageId } from "@/lib/claim/stages";
import {
  browserClaimStorage,
  buildSavedClaim,
  deleteSavedClaim as removeSavedClaim,
  readSavedClaim,
  savedClaimSummary,
  writeSavedClaim,
  type ParseSavedClaimResult,
  type SavedClaimSummary,
} from "@/lib/claim/saved-claim";
import {
  confirmHandover,
  emptyHandover,
  parseHandover,
  type HandoverRequest,
} from "@/lib/handover/handover";
import { CLAIM_SESSION_KEY } from "@/lib/claim/storage-keys";
import { clearClaimData } from "@/lib/privacy/clear-claim-data";
import {
  claimDraftSchema,
  defaultClaimValues,
  mergeDocumentState,
  type ClaimDraft,
} from "@/lib/validation/schemas";

export { createClaimReference, formatSubmittedOn } from "@/lib/claim/reference";

type Submission = {
  reference: string;
  submittedOn: string;
};

type SessionState = {
  values: ClaimDraft;
  visitedSteps: string[];
  submission: Submission | null;
  lastFormStageId: FormStageId;
  unclearFieldIds: string[];
  handover: HandoverRequest | null;
};

type ClaimFormContextValue = {
  visitedSteps: string[];
  lastFormStageId: FormStageId;
  markVisited: (stageId: string) => void;
  submission: Submission | null;
  setSubmission: (submission: Submission | null) => void;
  resetClaim: () => void;
  saveClaim: (stageId: FormStageId) => SavedClaimSummary | null;
  resumeSavedClaim: () => ParseSavedClaimResult;
  deleteSaved: () => void;
  savedSummary: SavedClaimSummary | null;
  savedError: "invalid" | null;
  savedHydrated: boolean;
  refreshSaved: () => void;
  unclearFieldIds: string[];
  toggleUnclearField: (fieldId: string) => void;
  handover: HandoverRequest | null;
  updateHandover: (patch: Partial<HandoverRequest>) => void;
  confirmHandoverRequest: (draft?: HandoverRequest) => HandoverRequest | null;
  startNewClaim: () => void;
};

const ClaimFormContext = createContext<ClaimFormContextValue | null>(null);

function readSession(): SessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CLAIM_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export function ClaimFormProvider({ children }: { children: ReactNode }) {
  const form = useForm<ClaimDraft>({
    resolver: zodResolver(claimDraftSchema),
    defaultValues: defaultClaimValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
  });
  const [visitedSteps, setVisitedSteps] = useState<string[]>(["insurance"]);
  const [lastFormStageId, setLastFormStageId] = useState<FormStageId>("insurance");
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [savedSummary, setSavedSummary] = useState<SavedClaimSummary | null>(null);
  const [savedError, setSavedError] = useState<"invalid" | null>(null);
  const [savedHydrated, setSavedHydrated] = useState(false);
  const [unclearFieldIds, setUnclearFieldIds] = useState<string[]>([]);
  const [handover, setHandover] = useState<HandoverRequest | null>(null);
  const restored = useRef(false);

  const refreshSaved = useCallback(() => {
    const storage = browserClaimStorage();
    if (!storage) {
      setSavedSummary(null);
      setSavedError(null);
      return;
    }
    const result = readSavedClaim(storage);
    if (result.ok) {
      setSavedSummary(savedClaimSummary(result.claim));
      setSavedError(null);
      return;
    }
    setSavedSummary(null);
    setSavedError(result.reason === "invalid" ? "invalid" : null);
  }, []);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const persisted = readSession();
    if (persisted) {
      form.reset({
        ...defaultClaimValues,
        ...persisted.values,
        documents: mergeDocumentState(persisted.values?.documents),
      });
      setVisitedSteps(persisted.visitedSteps?.length ? persisted.visitedSteps : ["insurance"]);
      setSubmission(persisted.submission);
      if (isFormStageId(persisted.lastFormStageId)) {
        setLastFormStageId(persisted.lastFormStageId);
      }
      setUnclearFieldIds(persisted.unclearFieldIds ?? []);
      setHandover(parseHandover(persisted.handover));
    }
    refreshSaved();
    setSavedHydrated(true);
  }, [form, refreshSaved]);

  useEffect(() => {
    const persist = (values: ClaimDraft) => {
      const payload: SessionState = {
        values,
        visitedSteps,
        submission,
        lastFormStageId,
        unclearFieldIds,
        handover,
      };
      sessionStorage.setItem(CLAIM_SESSION_KEY, JSON.stringify(payload));
    };

    persist(form.getValues());
    // eslint-disable-next-line react-hooks/incompatible-library -- sessionStorage sync only
    const subscription = form.watch((values) => persist(values as ClaimDraft));
    return () => subscription.unsubscribe();
  }, [form, visitedSteps, submission, lastFormStageId, unclearFieldIds, handover]);

  const markVisited = useCallback((stageId: string) => {
    setVisitedSteps((current) =>
      current.includes(stageId) ? current : [...current, stageId],
    );
    if (isFormStageId(stageId)) setLastFormStageId(stageId);
  }, []);

  const resetClaim = useCallback(() => {
    form.reset(defaultClaimValues);
    setVisitedSteps(["insurance"]);
    setLastFormStageId("insurance");
    setSubmission(null);
    setUnclearFieldIds([]);
    setHandover(null);
    sessionStorage.removeItem(CLAIM_SESSION_KEY);
  }, [form]);

  const saveClaim = useCallback(
    (stageId: FormStageId) => {
      const storage = browserClaimStorage();
      if (!storage) return null;
      const existing = readSavedClaim(storage);
      const saved = buildSavedClaim({
        values: form.getValues(),
        currentStageId: stageId,
        visitedSteps,
        previousReference: existing.ok ? existing.claim.reference : undefined,
        unclearFieldIds,
        handover,
      });
      try {
        writeSavedClaim(storage, saved);
      } catch {
        return null;
      }
      const summary = savedClaimSummary(saved);
      setSavedSummary(summary);
      setSavedError(null);
      return summary;
    },
    [form, visitedSteps, unclearFieldIds, handover],
  );

  const resumeSavedClaim = useCallback((): ParseSavedClaimResult => {
    const storage = browserClaimStorage();
    if (!storage) return { ok: false, reason: "invalid" };
    const result = readSavedClaim(storage);
    if (!result.ok) {
      setSavedSummary(null);
      setSavedError(result.reason === "invalid" ? "invalid" : null);
      return result;
    }
    const values: ClaimDraft = {
      ...defaultClaimValues,
      ...result.claim.values,
      documents: mergeDocumentState(result.claim.values.documents),
    };
    try {
      sessionStorage.setItem(
        CLAIM_SESSION_KEY,
        JSON.stringify({
          values,
          visitedSteps: result.claim.visitedSteps,
          submission: null,
          lastFormStageId: result.claim.currentStageId,
          unclearFieldIds: result.claim.unclearFieldIds,
          handover: result.claim.handover,
        } satisfies SessionState),
      );
    } catch {
      /* session quota is non-fatal; localStorage still holds the save */
    }
    try {
      form.reset(values);
      setVisitedSteps(result.claim.visitedSteps);
      setLastFormStageId(result.claim.currentStageId);
      setUnclearFieldIds(result.claim.unclearFieldIds);
      setHandover(result.claim.handover);
      setSubmission(null);
    } catch {
      /* next page load restores from sessionStorage */
    }
    setSavedSummary(savedClaimSummary(result.claim));
    setSavedError(null);
    return result;
  }, [form]);

  const deleteSaved = useCallback(() => {
    const storage = browserClaimStorage();
    if (storage) removeSavedClaim(storage);
    setSavedSummary(null);
    setSavedError(null);
    setHandover(null);
    setSubmission(null);
  }, []);

  const startNewClaim = useCallback(() => {
    form.reset(defaultClaimValues);
    setVisitedSteps(["insurance"]);
    setLastFormStageId("insurance");
    setSubmission(null);
    setUnclearFieldIds([]);
    setHandover(null);
    setSavedSummary(null);
    setSavedError(null);
    try {
      clearClaimData(window.localStorage, window.sessionStorage);
    } catch {
      sessionStorage.removeItem(CLAIM_SESSION_KEY);
    }
  }, [form]);

  const toggleUnclearField = useCallback((fieldId: string) => {
    setUnclearFieldIds((current) =>
      current.includes(fieldId) ? current.filter((item) => item !== fieldId) : [...current, fieldId],
    );
  }, []);

  const updateHandover = useCallback(
    (patch: Partial<HandoverRequest>) => {
      setHandover((current) => {
        const base = current ?? emptyHandover(lastFormStageId);
        const next = parseHandover({ ...base, ...patch, currentStageId: lastFormStageId }) ?? {
          ...base,
          ...patch,
          currentStageId: lastFormStageId,
        };
        return next;
      });
    },
    [lastFormStageId],
  );

  const confirmHandoverRequest = useCallback((draftOverride?: HandoverRequest) => {
    const draft = draftOverride ?? handover ?? emptyHandover(lastFormStageId);
    const result = confirmHandover({ ...draft, currentStageId: lastFormStageId });
    if (!result.ok) return null;
    setHandover(result.request);
    const storage = browserClaimStorage();
    if (storage) {
      const existing = readSavedClaim(storage);
      const saved = buildSavedClaim({
        values: form.getValues(),
        currentStageId: lastFormStageId,
        visitedSteps,
        previousReference: existing.ok ? existing.claim.reference : undefined,
        unclearFieldIds,
        handover: result.request,
      });
      try {
        writeSavedClaim(storage, saved);
        setSavedSummary(savedClaimSummary(saved));
        setSavedError(null);
      } catch {
        /* session still holds the request */
      }
    }
    return result.request;
  }, [form, handover, lastFormStageId, unclearFieldIds, visitedSteps]);

  const value = useMemo(
    () => ({
      visitedSteps,
      lastFormStageId,
      markVisited,
      submission,
      setSubmission,
      resetClaim,
      saveClaim,
      resumeSavedClaim,
      deleteSaved,
      savedSummary,
      savedError,
      savedHydrated,
      refreshSaved,
      unclearFieldIds,
      toggleUnclearField,
      handover,
      updateHandover,
      confirmHandoverRequest,
      startNewClaim,
    }),
    [
      visitedSteps,
      lastFormStageId,
      markVisited,
      submission,
      resetClaim,
      saveClaim,
      resumeSavedClaim,
      deleteSaved,
      savedSummary,
      savedError,
      savedHydrated,
      refreshSaved,
      unclearFieldIds,
      toggleUnclearField,
      handover,
      updateHandover,
      confirmHandoverRequest,
      startNewClaim,
    ],
  );

  return (
    <ClaimFormContext.Provider value={value}>
      <FormProvider {...form}>{children}</FormProvider>
    </ClaimFormContext.Provider>
  );
}

export function useClaimFormContext() {
  const context = useContext(ClaimFormContext);

  if (!context) {
    throw new Error("useClaimFormContext must be used within ClaimFormProvider");
  }

  return context;
}
