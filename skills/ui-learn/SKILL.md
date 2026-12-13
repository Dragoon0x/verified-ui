---
name: ui-learn
description: Turn the user's design corrections and preferences into written project rules in design.md so every future agent session follows them without being told again. Use when the user corrects a design decision, says "always" or "never" about UI, says remember this for next time, or repeats the same feedback twice.
---

# ui-learn

A correction given twice is a missing rule. Write it down where every skill reads, so no future session needs to be told again.

Every Verified UI skill reads `design.md` before building. Rules saved under `## House rules` therefore apply to every screen, in every session, for every agent working in the repo. `profile.mjs --force` keeps this section when it regenerates tokens.

## When to run

- The user corrects UI output ("too much padding", "we never use shadows", "buttons are always sentence case").
- The user states a preference with always, never, prefer or avoid.
- The same feedback comes up a second time in a session.
- A /ui-critique or /ui-ship review surfaces a finding the user agrees should hold everywhere.

## 1. Extract the rule

`references/rules.md` has more feedback-to-rule conversions, the anatomy of a good rule, how to handle conflicts and rules that fail the standard, and searches that find violations.

Turn the correction into a rule that is:

| Property | Test |
|---|---|
| Specific | Names the element or situation ("primary buttons", "tables", "marketing pages") |
| Checkable | Someone could look at a screen and say pass or fail |
| Scoped | States where it applies and where it does not |
| Reasoned | Includes the user's reason when they gave one |

| The user said | Rule |
|---|---|
| "Stop putting icons on every button" | Buttons: no leading icons except icon-only buttons and the four toolbar actions (add, filter, sort, export). Reason: icons on every button add noise |
| "Too much padding" (on cards) | Cards: 16 px padding on phones, 24 px from 768 px; never 32 px+. Reason: dense data screens |
| "We don't do shadows" | Elevation: borders only, no box-shadow, except overlays (menus, dialogs, toasts) |
| "Make it feel less corporate" | Not checkable yet: ask one question first ("Less formal copy, warmer colors, or rounder shapes?") |

If the correction is ambiguous, ask one question to scope it before writing.

## 2. Write it

Add the rule to `design.md` under `## House rules` (create the section if missing), one bullet per rule, newest last, with the date:

```md
## House rules
- 2026-12-12 · Buttons: no leading icons except icon-only buttons and toolbar actions (add, filter, sort, export). Reason: icons on every button add noise.
- 2026-12-13 · Elevation: borders only; box-shadow only on menus, dialogs and toasts.
```

- If the rule changes a token (spacing, radius, color), update the tokens block too and note it in House rules.
- If a new rule contradicts an old one, replace the old one and tell the user which rule it replaced.
- Keep rules short: one line each. Merge rules that cover the same element.

## 3. Apply

1. Fix the current screen to follow the rule.
2. Search the codebase for other places that break it:

```bash
grep -rnE "<Button[^>]*(icon|leftIcon|startIcon)=" --include=*.tsx src app components | head -40
grep -rnE "shadow-(sm|md|lg|xl)|box-shadow" --include=*.{tsx,css} src app components | grep -vE "menu|dialog|toast|popover"
```

3. List the hits for the user; fix them when the user asked for a broad change.
4. Every ui- skill reads design.md before building, so the rule now applies everywhere.

## 4. Confirm

Tell the user the exact rule text you saved, in one line, so they can correct the wording:

```
Saved to design.md › House rules: "Elevation: borders only; box-shadow only on menus, dialogs and toasts." 7 other places use shadows; want me to fix them?
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| "Make it cleaner" as a rule | Nobody can check it | Ask, then write a checkable rule |
| A rule with no scope | Applies where it should not (shadows banned on dialogs) | State where it applies |
| Saving only in the chat | The next session forgets | design.md |
| Two rules that contradict | Agents pick one at random | Replace the old one |
| Fixing the codebase unasked | Surprise changes across the app | List, then fix on request |

## Must pass before done

1. The rule is in design.md, specific, checkable and scoped.
2. The current screen follows it and /ui-verify still passes.
3. The user saw the exact rule text.

## Hand off

- /ui-profile if the rule changes tokens widely.
- /ui-verify after applying the rule.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
