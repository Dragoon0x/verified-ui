---
name: ui-learn
description: Turn the user's design corrections and preferences into written project rules in design.md so every future agent session follows them without being told again. Use when the user corrects a design decision, says "always" or "never" about UI, says remember this for next time, or repeats the same feedback twice.
---

# ui-learn

A correction given twice is a missing rule. Write it down where every skill reads.

## When to run

- The user corrects UI output ("too much padding", "we never use shadows", "buttons are always sentence case").
- The user states a preference with always, never, prefer, avoid.
- The same feedback appears a second time in a session.

## 1. Extract the rule

Turn the correction into a rule that is:

| Property | Test |
|---|---|
| Specific | Names the element or situation ("primary buttons", "tables", "marketing pages") |
| Checkable | Someone could look at a screen and say pass or fail |
| Scoped | States where it applies and where it does not |
| Reasoned | Includes the user's reason if they gave one |

Example: user says "stop putting icons on every button".
Rule: `Buttons: no leading icons except for icon-only buttons and the four toolbar actions (add, filter, sort, export). Reason: icons on every button add noise.`

If the correction is ambiguous, ask one question to scope it before writing.

## 2. Write it

Add the rule to design.md under `## House rules` (create the section if missing), one bullet per rule, newest last, with the date:

```
## House rules
- 2026-12-12 · Buttons: no leading icons except icon-only buttons and toolbar actions. Reason: icons on every button add noise.
```

If the rule changes a token (spacing, radius, color), update the JSON tokens block instead and note it in House rules.

If a new rule contradicts an old one, replace the old one and say so.

## 3. Apply

1. Fix the current screen to follow the rule.
2. Search the codebase for other places that break it and list them for the user (fix them if the user asked for a broad change).
3. Every ui- skill reads design.md before building, so the rule now applies everywhere.

## 4. Confirm

Tell the user the exact rule text you saved, in one line, so they can correct the wording.

## Done when

1. The rule is in design.md, specific and scoped.
2. The current screen follows it and /ui-verify still passes.
