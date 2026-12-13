---
name: ui-copy
description: Rewrite interface copy including headlines, buttons, labels, errors, empty states and confirmations to be specific, short and consistent, removing filler and AI-sounding phrases. Use when the user asks to improve copy, UX writing, microcopy, button labels, error messages, sounds generic, sounds like AI, or the verify report flags filler copy.
---

# ui-copy

Interface copy is instructions. Every string either tells people what something is, what will happen, or what to do next. Generic copy (`Unlock the power of seamless billing`) tells them nothing and marks the product as generated. Specific copy ("Send an invoice in a minute. Get paid in two days.") is built from facts, so this skill starts by collecting them.

## Gather first

1. **Facts.** From the README, docs, pricing, changelog and existing pages, list: what the product does, for whom, and concrete specifics (numbers, limits, speeds, integrations, prices, regions).
2. **Vocabulary.** The words users and the data model use for core objects: invoice or bill, workspace or team, customer or client. Pick one per object.
3. **The current strings** on the screens in scope, including errors, empty states, toasts and confirmations (search for them in components and i18n files).
4. **The verify AI tells findings:** filler phrases, placeholder content, emoji icons.
5. **Voice constraints** in design.md House rules (formal or casual, "we" or not).

If there are no facts at all, ask one question: what does the product do, for whom, and what makes it different, in one sentence each.

## 1. Rules by element

| Element | Rule | Example |
|---|---|---|
| Headline | The outcome with a concrete noun, 4 to 10 words | "Send invoices in 40 currencies" |
| Subline | How, with one or two specifics, under 25 words | "Payment links, reminders at 1, 7 and 14 days, payouts in two business days." |
| Button | Verb plus object; says what happens | "Create project", "Save changes", "Delete 3 files" |
| Primary on a form | Repeats the form's purpose | "Create account" on a signup form, not "Submit" |
| Link | Describes the destination | "View billing history", never "Click here" or "Learn more" alone |
| Label | Noun, sentence case, no colon | "Email address" |
| Helper | Why or the format, under 12 words | "We send receipts here." |
| Error | What went wrong, then how to fix it | "Card declined. Try another card or contact your bank." |
| Validation | The rule, with the user's value when useful | "Card number is 16 digits. You entered 12." |
| Empty state | What will be here, then the first action | "No projects yet. Create one to start tracking time." |
| Confirmation | The action, the object and the consequence | "Delete workspace and its 14 projects? This can't be undone." |
| Destructive button | Repeats the action | "Delete workspace", never "OK" or "Yes" |
| Success | What changed, only when not already visible | "Invite sent to sam@company.com" |
| Loading | What is happening, with a count when known | "Importing 1,204 contacts…" |
| Toast with undo | Past tense plus Undo | "Invoice archived. Undo" |
| Tooltip | Names the action, 1 to 4 words | "Copy link" |

## 2. Voice

- Sentence case everywhere except proper nouns. Title Case Buttons read as shouting.
- Second person ("your projects"), active voice, present tense.
- One word per thing, everywhere: pick "workspace" or "team", never both.
- Numbers as digits: "3 invoices", "2 business days".
- No exclamation marks in errors; at most one per screen elsewhere.
- No apologies for normal states (`Oops!`, `Uh oh`). Errors are plain and helpful.
- Contractions are fine ("can't", "you're") unless House rules say formal.

## 3. Remove

- Every phrase in the verify blocklist: `unlock`, `seamless`, `supercharge`, `cutting-edge`, `elevate`, `robust`, `world-class`, `effortless`, `all-in-one`, `leverage`, `empower`, `revolutionize`, `next-generation`, `game-changer` and the rest in `ui-verify/references/blocklist.md`.
- Placeholder content: `lorem ipsum`, `John Doe`, `example.com`, `Acme` used as filler, `Feature 1`.
- Vague verbs when a specific one exists: manage, handle, process, leverage.
- Doubled meaning: `quickly and easily`, `simple and intuitive`.
- Hedges and boasts: `best-in-class`, `the only platform you'll ever need`.

## 4. Procedure

1. Build a glossary from the facts and vocabulary:

| Term | Use for | Never |
|---|---|---|
| Invoice | A bill sent to a customer | Bill, statement |
| Customer | Who you invoice | Client, user |
| Payout | Money moved to your bank | Withdrawal, transfer |

2. Add the glossary to design.md under `## Copy` so every skill uses it.
3. Rewrite each screen in place, element by element, using section 1. Keep strings in the existing i18n system when there is one.
4. Read every button aloud with the screen it is on: does it say what happens?
5. Run /ui-verify; the AI tells check must be clean.

## Before and after

| Before | After |
|---|---|
| `Supercharge your billing with our all-in-one platform` | Send an invoice in a minute. Get paid in two days. |
| Get started | Send your first invoice |
| `Something went wrong!` | We couldn't save the invoice. Check your connection and try again. |
| `No data` | No invoices yet. Create one to bill your first customer. |
| `Are you sure?` | Delete invoice INV-1042? The customer can no longer pay it. |
| Submit | Create account |

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Writing copy before collecting facts | Generic by necessity | Facts first, then sentences |
| "Learn more" links | Says nothing about the destination | Name the destination |
| Errors that blame or apologize | Users still do not know what to do | What happened plus the fix |
| Different words for one thing | People think they are different things | Glossary |
| Clever headlines | Readers skim; clever reads as vague | The outcome, plainly |

## Must pass before done

1. Verify AI tells check: 0 filler or placeholder hits on every route.
2. Every button and link passes the "says what happens" test.
3. The glossary exists in design.md and terms are consistent across screens.

## Hand off

- /ui-landing and /ui-empty-states, where copy carries most of the screen.
- /ui-forms for labels, helpers and validation messages.
- /ui-learn when the user corrects a word that should change everywhere.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
