# Final quality report

University prototype quality record. Not a production release sign-off.

## Final functionality review

Inspected in code (and, where the local app was running, in the browser):

| Feature | Status |
| --- | --- |
| Start new claim `/claim/insurance` | Present; `/claim` redirects there |
| Eight form stages + review | Present; Zod per step |
| Back/forward without losing in-tab answers | Session persist via `sessionStorage` |
| Progress and incomplete skip | Progress + “Continue without completing this step”; review lists unfinished sections |
| Save / resume / delete | `saved-claim.ts` + home card; files not restored as blobs |
| Human handover | `/claim/handover`; simulated `HA-` reference |
| AI on/off, explain, suggestions | `/api/assistant` local engine; no API key |
| Documents | Checklist + client validation |
| Confirmation + track | Simulated copy; sample timeline if no submission |
| Privacy + deletion | `/privacy` + `clearClaimData` |
| Accessibility settings + FI/EN/SV | Preferences provider + i18n |
| Reading assistance | `lib/speech.ts`; browser-dependent |

No payment, auth, or insurer APIs were found. Assistant POST sanitises the body and does not log it.

## Accessibility review summary

See `ACCESSIBILITY_USABILITY_AUDIT.md`. Improvements include dialog focus traps, labelled progress, colour-blind presentation, reset settings, error summary, and `aria-required`. **WCAG 2.2 AA is not claimed.** Manual assistive-technology testing remains required.

## Usability review summary

Nielsen heuristics were applied in the accessibility audit. Remaining presentation risks: compact default shadcn sizes if used without `size="xl"`; header nav can scroll on small screens; Need Help on every field when simplified layout is off.

Prototype honesty: home note, footer, privacy, confirmation, tracking, and handover now state that submission and support are simulated.

## Automated test results

Filled after the final command run in this pass.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint .` | Pass with 2 warnings (`window.location.assign` in save-and-exit) |
| `npm test` | 32 passed (9 files) |
| `npm run build` | Pass (Next.js 16.4.6). Routes: `/`, `/claim`, `/claim/[stage]`, `/claim/handover`, `/privacy`, `/track`, `/api/assistant` |
| axe-core (jsdom sample) | Pass; jsdom cannot evaluate canvas contrast |

## Known issues

- ESLint warnings on `window.location.assign` in Save and exit (full navigation so the home page shows `?saved=1`). Behaviour is intentional.
- jsdom cannot run axe colour-contrast canvas checks (`HTMLCanvasElement.getContext` missing).
- Saved document **files** must be re-selected after a browser restart.
- Speech features are unavailable in some browsers.
- Track page `metadata.title` is English-only in the HTML document title; visible heading follows the selected language.
- Unused shadcn primitives (`alert`, `radio-group`) remain from the UI kit and are not wired into the claim journey.

## Recommendations for future development

1. Independent keyboard and screen-reader pass (VoiceOver, NVDA, TalkBack) before any accessibility claim.
2. Contrast measurement on every token, including hover and disabled.
3. Native review of Finnish and Swedish copy.
4. If this became a real service: backend, identity, encrypted storage, and removal of browser-held medical and bank fields.
5. Keep AI optional and labelled; do not add diagnosis or cover decisions.
