---
name: ui-copy
description: Rewrite interface copy including headlines, buttons, labels, errors, empty states and confirmations to be specific, short and consistent, removing filler and AI-sounding phrases. Use when the user asks to improve copy, UX writing, microcopy, button labels, error messages, sounds generic, sounds like AI, or the verify report flags filler copy.
---

# ui-copy

Interface copy is instructions. Say what happens, in the user's words, as briefly as clarity allows.

## 1. Collect facts first

From README, product docs and existing pages, list: what the product does, for whom, concrete specifics (numbers, integrations, limits, speeds), the vocabulary users use for the core objects (projects, workspaces, invoices). Copy is built from these; nothing else.

## 2. Rules by element

| Element | Rule | Example |
|---|---|---|
| Headline | Outcome with a concrete noun, 4 to 10 words | "Send invoices in 40 currencies" |
| Button | Verb plus object, says what happens | "Create project", "Save changes", "Delete 3 files" |
| Link | Describes the destination | "View billing history", never "Click here" |
| Label | Noun, sentence case, no colon | "Email address" |
| Helper | Why or format, under 12 words | "We send receipts here" |
| Error | What went wrong and how to fix it | "Card declined. Try another card or contact your bank" |
| Empty state | What will be here and the first action | "No projects yet. Create one to start tracking time" |
| Confirmation | Names the action and consequence | "Delete workspace and 14 projects? This can't be undone" |
| Success | What changed, only if not visible | "Invite sent to sam@company.com" |
| Loading | What is happening | "Importing 1,204 contacts…" |

## 3. Voice

- Sentence case everywhere except proper nouns.
- Second person ("your projects"), active voice, present tense.
- Same word for the same thing everywhere: pick "workspace" or "team", never both.
- No exclamation marks in errors. At most one per screen elsewhere.
- Numbers as digits.

## 4. Remove

Every phrase in the verify blocklist (`unlock`, `seamless`, `supercharge`, `cutting-edge`, `elevate`, `robust`, `world-class`, `effortless`, `all-in-one`, `leverage`, `empower`, and the rest in `ui-verify/references/blocklist.md`), placeholder content (`lorem ipsum`, `John Doe`, `example.com`), vague verbs (manage, handle, process) when a specific verb exists, and doubled meaning ("Quickly and easily").

## 5. Apply

Build a glossary table (term, use, never use) and add it to design.md under a `copy` section so every skill follows it. Then rewrite each screen's strings in place.

## Done when

1. Verify AI tells check: 0 filler or placeholder hits on every route.
2. Every button and link passes the "says what happens" test.
3. Glossary exists and terms are consistent across screens.
