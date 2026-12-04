# Health Claim Service

Accessible digital health insurance claim prototype for a university project on the **impact and benefits of digitalisation**.

This is a **demonstration only**. It does not connect to an insurer, process real claims, make medical or compensation decisions, or use real customer data. Use fictional example details.

## Purpose

The prototype shows how a calm, step-by-step digital journey can help people:

- understand what a health insurance claim is asking for
- provide information at their own pace
- use optional AI explanations without losing control of answers
- save progress, request simulated human help, and review before a simulated submission

## Main features

- Eight-step claim form (insurance, claimant, incident, treatment, expenses, documents, reimbursement, review)
- Visible progress, back/forward navigation, and continue with incomplete steps
- Optional simulated AI assistant (explain, describe, missing information, documents, resume, handover) with accept/edit/reject and a full path with AI off
- Supporting document checklist, local file selection (PDF/JPG/PNG, 5 MB), statuses including add later / unavailable
- Save and resume in the browser (`localStorage`), separate from language and accessibility preferences
- Human assistance handover with a summary and fictional `HA-` reference (not sent to staff)
- Simulated submission confirmation and tracking timeline
- Accessibility settings: Finnish / English / Swedish, text size, high contrast, colour-blind-friendly presentation, simplified layout, reading assistance where the browser supports it
- Privacy information page and local data deletion

## Technology stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui, Lucide icons
- React Hook Form and Zod
- Vitest, axe-core (jsdom sample), ESLint

There is no authentication, payment system, or external AI API key. Confirmed submissions are stored in a **local SQLite file** at `data/claims.sqlite` on the machine running `npm run dev`. That file is not an insurer system.

## Installation and how to run locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (including a sample axe-core check) |

## Languages

Finnish (`fi`), English (`en`), and Swedish (`sv`) for interface copy. Claim answers are stored as entered; option values stay as stable keys with localised labels. Change language from **Accessibility** in the header.

## Prototype limitations

- No real insurance company, claims handler, or medical professional is involved.
- Submission, tracking, and human assistance are simulated in this browser.
- Uploaded files are not sent to a server. File contents are not persisted across a full restart; filenames and statuses can be saved.
- The assistant is rule-based and simulated. It must not be treated as an insurance decision service.
- Browser storage is not secure storage for real health, identity, or bank data.
- The project does not claim WCAG 2.2 AA conformance, legal privacy compliance, or production security.

Further detail: `PROJECT_OVERVIEW.md`, `FEATURES_AND_LIMITATIONS.md`, `ACCESSIBILITY_USABILITY_AUDIT.md`, `FINAL_QUALITY_REPORT.md`.
