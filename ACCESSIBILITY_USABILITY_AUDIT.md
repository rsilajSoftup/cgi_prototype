# Accessibility and usability audit

Prototype: Health Claim Service (university demonstration). This is **not** a WCAG 2.2 AA conformance claim and not a production accessibility statement.

## Audit scope

Reviewed the existing Next.js prototype without rebuilding it:

- Home, process overview, privacy, track, eight claim steps, review/submit, confirmation, tracking timeline
- Accessibility settings, language (FI/EN/SV), save/resume, human handover, document checklist/upload, AI assistant (optional, simulated)
- Navigation, dialogs, forms, errors, progress, mobile layout (CSS breakpoints; no device lab)

Methods used: code inspection, axe-core on representative markup in jsdom, existing Vitest suite, TypeScript and ESLint. **No** VoiceOver, NVDA, TalkBack, or real keyboard-only session on every page was completed in this pass.

## WCAG 2.2 AA criteria reviewed

Inspected against the POUR model. Automated axe tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` on a static HTML sample, not on the live React tree.

| Area | What was checked | Result of this pass |
| --- | --- | --- |
| 1.1.1 Non-text content | Decorative icons `aria-hidden`; file input labelled | Code review; sample axe pass |
| 1.3.1 Info and relationships | Headings, fieldsets, labels, lists, `aria-current` | Improved; live AT not run |
| 1.4.3 Contrast | Darkened `--muted-foreground`; high-contrast token set expanded | Visual ratio not measured with a meter on every component |
| 1.4.4 / 1.4.10 Resize / reflow | Text-size prefs; header wrap; `overflow-x-clip` | Zoom/reflow needs manual check |
| 1.4.11 Non-text contrast | Focus ring 3px; step borders | Manual |
| 1.4.1 Use of colour | Step state text + colour-blind outlines/underlines | Manual (including deuteranopia simulation) |
| 2.1.1 Keyboard | Links, buttons, dialogs, skip link | Code + focus trap; full journey not keyboard-tested |
| 2.4.3 / 2.4.7 / 2.4.11 Focus | `:focus-visible`; skip link; dialog restore | Manual |
| 2.4.4 Link purpose | Nav and actions use visible names | Code |
| 2.4.6 Headings and labels | Stage headings; field labels with required/optional | Code |
| 2.5.8 Target size (minimum) | Primary actions `min-h-11` (~44px) | Default `size` buttons elsewhere may still be smaller |
| 3.2.3 / 3.2.4 Consistent nav | Header + progress | Code |
| 3.3.1 / 3.3.2 / 3.3.3 Errors | Step error summary, field `aria-describedby`, `aria-required` | Code; AT not run |
| 4.1.2 Name, role, value | Dialogs `aria-modal`; progressbar label; file `aria-label` | Code + sample axe |
| 4.1.3 Status messages | Save confirm `role="status"`; assistant `aria-live="polite"`; form summary `role="alert"` | AT not run |

**Not passed as AA:** the live application was not fully tested with assistive technology. Do not treat the sample axe run as site-wide conformance.

## Nielsen's 10 heuristics

Severity: Critical = blocks the journey; Major = frequent confusion; Minor = workaround exists; Cosmetic = polish.

### 1. Visibility of system status

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Progress bar was `aria-hidden`; step state relied heavily on colour | Claim progress | Major | Labelled progressbar; visible + SR step state (current/complete/not started) |
| Save and handover already expose status | Home, banner | — | Kept |

### 2. Match between the system and the real world

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Copy already uses claim language (policy, invoice, reimbursement) | Forms | Minor remaining | Keep; no insurer jargon added |

### 3. User control and freedom

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Invalid fields blocked Continue with no skip | Step form | Major | “Continue without completing this step” plus hint; submit still validates |
| Dialogs lacked Escape / trap | Accessibility panel, assistant overlay | Major | Shared focus trap, Escape, restore focus |
| Save/exit, back, reject AI, human help | Journey | — | Preserved |

### 4. Consistency and standards

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Nav `aria-label` was English-only | Header | Minor | Localised |
| Required/optional already shown | Fields | — | Added `aria-required` |

### 5. Error prevention

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Delete saved data already confirms | Home, privacy | — | Kept |
| File type/size already validated client-side | Documents | — | File control labelled for AT |

### 6. Recognition rather than recall

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Why-text and hints exist; Need Help on every field crowded simplified layout | Fields | Minor | Hide Need Help and Explain this when simplified layout is on |
| Original vs AI suggestions already labelled | Assistant | — | Kept |

### 7. Flexibility and efficiency of use

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Language, text size, contrast, AI on/off existed; colour-blind and reset missing | Settings | Major | Colour-blind presentation + reset to defaults |
| Claim without AI already possible | Settings / panel | — | Kept |

### 8. Aesthetic and minimalist design

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Header crowded on small screens | Site header | Minor | Wrap + horizontal nav scroll; icon-only assistant/settings on mobile (labels SR-only) |

### 9. Help users recognise, diagnose, and recover from errors

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Errors existed but focus jumped to first invalid control | Step form | Minor | Focus error summary; field messages stay associated via `aria-describedby` |
| Multiple `role="alert"` per field could over-announce | Fields | Minor | Summary is the alert; field errors are text |

### 10. Help and documentation

| Finding | Where | Severity | Action |
| --- | --- | --- | --- |
| Privacy, AI can/cannot, document purpose copy exist | Privacy, assistant, documents | — | Settings now state that users need not disclose why they need adjustments |

## Issues identified (before / after)

| ID | Issue | Severity | Status |
| --- | --- | --- | --- |
| A1 | Accessibility panel not modal (no trap, Escape, `aria-modal`) | Major | Fixed |
| A2 | No colour-blind-friendly preference | Major | Fixed |
| A3 | No reset for accessibility preferences | Major | Fixed |
| A4 | Muted text contrast likely below 4.5:1 | Major | Improved (not independently measured on all surfaces) |
| A5 | High-contrast theme missed several tokens | Major | Expanded |
| A6 | Progress not exposed to AT; colour-only step state | Major | Fixed |
| A7 | Continue blocked incomplete steps | Major | Fixed (optional skip; submit still required later) |
| A8 | Missing `aria-required` | Minor | Fixed |
| A9 | Assistant overlay Tab could leave the dialog | Major | Focus trap; backdrop not in tab order |
| A10 | Skip link used off-screen positioning | Minor | Uses `sr-only` until focused |
| A11 | Duplicate step titles for screen readers on large screens | Minor | Visible title `aria-hidden` |
| A12 | File input lacked accessible name when visually hidden | Major | `aria-label` |
| A13 | Simplified layout still showed extra field actions | Minor | Hidden |
| A14 | Timeline current item colour-only | Minor | `aria-current="step"` + thicker border |
| A15 | Default shadcn control height 32px | Minor | Claim fields/buttons already `h-11`; leftover default sizes not fully purged |

## Changes implemented

- Colour-blind-friendly `data-color-blind` presentation and preference persistence
- Reset accessibility settings (language, size, contrast, colour-blind, simplified, AI) without asking why
- Dialog focus management (`src/lib/a11y/use-dialog-focus.ts`) for settings and assistant
- Stronger default muted foreground and fuller high-contrast palette
- Claim progress: labelled progressbar, text status, colour-blind patterns
- Continue without completing a step, with explanation
- `aria-required` on labelled controls; error summary focus
- Localised main navigation name; wrapping header
- File upload accessible name
- axe-core + jsdom sample test; preference copy tests
- This document

Functionality preserved: claim steps, AI (optional), documents, save/resume, handover, confirmation, tracking, privacy/data deletion, FI/EN/SV.

## Remaining limitations

- Not a certified AA product. Contrast was improved by design tokens, not a full palette audit with APCA/WCAG meters on every state (hover, disabled, charts).
- Speech (TTS/STT) depends on the browser; unsupported browsers already show a message.
- Saved document **files** still do not survive a full restart (metadata only) — existing product rule.
- Automated axe does not load React, CSS computed colours, or open every dialog.
- Review/submit can still block on required fields (intentional).
- Some shadcn primitives keep compact default sizes if used without `size="xl"`.

## Checks that require manual testing

1. Keyboard: Tab/Shift+Tab through home → all eight steps → review → track; Escape on settings and assistant; skip link.
2. Screen readers (VoiceOver macOS/iOS, NVDA+Firefox, TalkBack): progress, live regions, dialogs, radio groups, file input, handover confirm, delete confirm.
3. Contrast analyser on muted text, primary buttons, error text, focus ring vs background, high-contrast mode.
4. Colour-blind simulation (deuteranopia/protanopia) on progress and timeline.
5. Zoom 200% and 400% reflow; 320px width; landscape mobile.
6. Dynamic announcements: save confirmation, assistant replies, form errors, handover banner.
7. Touch targets on real phones, including header overflow nav.
8. Finnish and Swedish with a native reader for tone and required/optional wording.

## Automated checks

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint .` | Pass with 2 existing warnings (`window.location.assign` in save-and-exit; not introduced here) |
| `npm test` (Vitest) | 32 passed (9 files), including axe-core sample and preference copy |
| axe-core (jsdom, WCAG 2 A/AA + 2.1 A/AA + 2.2 AA tags) | No violations on representative static markup. jsdom logged `HTMLCanvasElement.getContext` not implemented; colour contrast of computed CSS was **not** evaluated |

Limitations of this automation: no React component mount, no CSS cascade, no open dialogs, no real browser, no screen reader. Canvas/contrast rules in axe are incomplete in jsdom.

## Final status

The prototype is **more operable and understandable** than before this audit (settings, dialogs, progress, incomplete-step control, labels). It is **not** verified WCAG 2.2 AA. Treat remaining work as the manual list above before any public accessibility claim.
