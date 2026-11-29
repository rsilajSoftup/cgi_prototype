# Features and limitations

Factual list based on the current codebase. Nothing here is a live insurance service.

## Implemented features

| Area | What exists |
| --- | --- |
| Journey | Home, eight form stages, review, confirmation, `/track`, `/privacy`, `/claim/handover` |
| Forms | React Hook Form + Zod per step; required/optional labels; hints; edit from review |
| Navigation | Progress (step n of 8), back, continue, continue without completing this step, visited steps |
| Documents | Checklist (invoice, report, prescription, payment, other), statuses, local PDF/JPG/PNG up to 5 MB, capture guidance, re-upload prompt after save |
| AI | Optional overlay/sidebar; intents for explain, describe, missing, documents, resume, handover; accept/edit/reject; AI off |
| Speech | Listen / speak where `speechSynthesis` / `SpeechRecognition` exist |
| Save/resume | `localStorage` saved claim (no PII in the home overview); session draft in `sessionStorage` |
| Human help | Reasons, optional message, summary, fictional `HA-` reference, banner, persisted with save |
| Accessibility | FI/EN/SV, text size, high contrast, colour-blind-friendly, simplified layout, reset, persist in `localStorage` |
| Privacy | Privacy page, who-can-see hints, delete saved claim, start new claim (clears local claim data) |
| i18n | Interface strings in Finnish, English, and Swedish |

## Simulated features

These look like service outcomes but **do not leave this browser** (except a same-origin POST to `/api/assistant`, which runs local code only):

- Claim submission and claim reference (`HC-` style)
- Tracking timeline and “under review” status
- Human assistance request and `HA-` reference
- AI answers and suggestions (deterministic/simulated engine, no external model key)
- Example claim on `/track` when the user has not confirmed a submission

## Features that are not implemented

- Real insurer, policy, or payment integrations
- User accounts, login, or multi-device sync
- Server-side database or document storage
- Document recognition, OCR, or authenticity checks
- Real medical advice, cover decisions, or fraud detection
- Real contact with support staff or claims handlers
- Email/SMS notifications
- Certified WCAG, security, or privacy compliance programmes

## Current technical limitations

- Data lives in `localStorage` / `sessionStorage`. Other software on the device can read it. Clearing site data removes it.
- Uploaded **files** are not stored as blobs across restart; metadata (name, type, size, status) can be saved.
- The assistant snapshot omits identifiers but still runs in the same web app; it is not a confidential processing environment.
- Speech depends on the browser and OS.
- Automated accessibility tests cover a static HTML sample, not every React screen.
- High-contrast and colour-blind modes are CSS presentations, not a clinical accessibility certification.
- English option *values* (for example `health`) stay in data; labels are translated.

## What a production service would require

- Identity and policy verification, authorised backend APIs, and audit logging
- Encrypted storage, retention schedules, and a real privacy notice / DPA
- Human claims handling, exception processes, and accessible support channels
- Independent WCAG 2.2 AA testing with assistive technologies
- Threat modelling, secrets management, and no storage of unnecessary health data in the browser
- Document handling that matches legal and medical record rules
- AI that is evaluated, monitored, and clearly bounded — or omitted

This repository is a **university interaction prototype**, not a blueprint that can be switched on as an insurer product.
