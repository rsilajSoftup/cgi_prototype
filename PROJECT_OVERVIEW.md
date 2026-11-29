# Project overview

## The problem

Health insurance claims ask for policy, personal, medical, expense, document, and payment details. Paper and poorly designed digital forms can make it hard to know:

- where you are in the process
- why a question is asked
- what is required versus optional
- how to continue if you do not know an answer
- how to get help without giving up control of your information

People with different languages, digital skills, and accessibility needs are especially affected.

## Project objectives

1. Demonstrate a complete, understandable digital claim journey.
2. Show how accessibility settings and plain language support a wider range of users.
3. Show how optional AI can explain and suggest without rewriting the user’s answers.
4. Keep user control: skip, save, resume, reject suggestions, turn AI off, request simulated human help, review before simulated submit.
5. Be honest that this is a university prototype, not a live insurer service.

## Research question

How can an accessible, AI-supported digital health insurance claim journey help users understand requirements, provide information, and retain control over their claim process?

## Intended users

- People submitting a health-related insurance claim (or helping a family member)
- Users who prefer Finnish, English, or Swedish
- Users who benefit from larger text, higher contrast, colour-blind-friendly presentation, or a simpler layout
- Users who want optional explanations, and users who want to complete the form without AI

This is not a product for real patients or real policy administration.

## Main user journey

1. Home: start a new claim or continue a saved demonstration claim.
2. Insurance and policy details.
3. Claimant contact details.
4. Illness or incident description (optional incident assistance).
5. Medical treatment information.
6. Medical expenses and totals.
7. Supporting documents (checklist, status, optional local file).
8. Reimbursement details.
9. Review, declaration, simulated submission.
10. Confirmation and simulated tracking timeline.

Throughout: Save and exit, Get human help, Accessibility, optional AI assistant.

## Key design principles

- One main task per screen; progress is always visible.
- Plain language; required and optional are labelled.
- Colour is not the only status cue.
- AI is optional, labelled “simulated”, and never the only path.
- Prototype limits are stated on the home page, footer, privacy page, confirmation, tracking, and handover.

## How AI supports the user while preserving control

- The assistant asks or explains; it does not overwrite form fields.
- Suggestions are labelled. The user can accept, edit, reject, or skip.
- Incident follow-ups are one question at a time.
- Files are not sent to the assistant. The API uses a reduced snapshot (no names, IBAN, or file contents).
- Disallowed topics include diagnosis, cover decisions, payout estimates, and fraud assessment.
- Accessibility settings include turning the assistant off.

## How accessibility is addressed

- Semantic structure, labels, error summaries, dialogs with focus management, skip link, and ~44 px primary targets
- Text size, contrast, colour-blind-friendly presentation, simplified layout, FI/EN/SV
- Reading aloud and speech input where the browser supports Web Speech
- Audit notes and remaining manual tests: `ACCESSIBILITY_USABILITY_AUDIT.md`

This is not a certified WCAG 2.2 AA product.

## How the prototype demonstrates digitalisation impact

Compared with a paper or opaque portal journey, the prototype shows:

- **Transparency:** why each section is asked, and what happens after simulated submit
- **Pace:** save incomplete work; continue without finishing a step
- **Inclusion:** language and presentation choices without disclosing a disability
- **Assistance without takeover:** explanations and suggestions stay separate from the user’s answers
- **Handover:** a structured summary for a person, without requiring AI first

A real insurer would still need identity, policy systems, secure storage, and human processes. This prototype is evidence of *interaction design*, not of operational claims handling.
