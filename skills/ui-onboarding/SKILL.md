---
name: ui-onboarding
description: Build or fix signup, first-run setup, welcome flows and product tours that get a new user to their first success fast and pass verification. Use when the user asks for onboarding, signup flow, setup wizard, welcome screen, first-run experience, getting started checklist or product tour.
---

# ui-onboarding

Onboarding has one goal: the user's first real success. Every step that does not move toward it gets cut or deferred.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. Define the first success in one line: "User sends their first invoice", "User deploys a project". Find where in the app that happens.
3. List every field and decision currently asked before that moment. Mark each as required-now, can-default or can-ask-later.

## Flow rules

- Ask only required-now fields. Default everything else and let the user change it later in settings.
- 3 to 5 steps maximum. Each step has one decision or one group of related fields.
- Show progress: "Step 2 of 4" in text plus a progress bar. Never a progress bar alone.
- Every step after the first has a Back action. Steps that are optional have Skip.
- Persist answers as the user goes. Refreshing the page resumes at the same step.
- The final step lands the user inside the product doing the first-success action, not on a "You're all set!" screen.

## Screen structure (each step)

| Element | Rule |
|---|---|
| Title | What this step is for, 3 to 7 words |
| Helper line | Why it is asked, under 20 words |
| Fields | Follow /ui-forms |
| Primary button | Names the next step: "Continue to team setup", final step names the outcome: "Create workspace" |
| Secondary | Back as a text button on the left, Skip if optional |

Width: single column, max 480 px. Center the column, left-align the content inside it.

## Getting-started checklist (if the product has several setup tasks)

- 3 to 5 tasks, each with a verb title and the time it takes.
- Completed tasks show done state and stay visible.
- Dismissible, and the user can reopen it from the help menu.

## Tours

Only if the UI has a non-obvious core interaction. Max 3 tooltips, each anchored to the real element, dismissible with Escape, never blocking the action they describe.

## States

- Loading between steps: button shows a spinner and keeps its width, inputs stay visible.
- Server errors: inline at the field or above the button, never a lost form.
- Returning user mid-flow: resume screen with their progress.

## Mobile

Primary button sticks to the bottom of the viewport above the safe area inset. Inputs use the right `inputmode` and `autocomplete`. Keyboard must not cover the focused field.

## Done when

1. /ui-verify PASS on every step route (or every step rendered via query param or test route).
2. Steps counted: 5 or fewer before first success.
3. The flow survives a refresh mid-way.
