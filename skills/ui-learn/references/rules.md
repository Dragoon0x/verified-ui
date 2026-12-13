# Writing house rules that hold

A house rule is only useful if a future session, with no memory of the conversation, can apply it and check it. This file shows how to turn the common kinds of feedback into rules, and how to keep the rule list healthy as it grows.

## From feedback to rule

| Feedback | Ask first? | Rule |
|---|---|---|
| "Too much padding" (on a dashboard) | No | Cards on dashboards: 16 px padding below 768 px, 20 px above. Reason: dense data screens |
| "Use our blue" | No, if a hex is given | Accent: #0b5cad (6.7:1 on white). Update the tokens block |
| "Make buttons less shouty" | Yes: weight, size or color? | Buttons: 500 weight, sentence case, 14 px label; one filled button per view |
| "Don't round everything" | No | Radius: 6 px on controls and cards, 0 on tables and full-bleed images, 999 px only on avatars and pills |
| "No emojis" | No | Copy: no emoji in UI text, toasts or empty states |
| "Our users are on old Android phones" | No | Performance: no backdrop-filter, no animated shadows; verify with 4× CPU always |
| "I hate those skeleton shimmers" | No | Loading: static skeletons, no shimmer |
| "This feels too corporate" | Yes: copy, color or shape? | Write the rule only after the answer |
| "Always show the total at the top" | No | Tables with money: the total sits above the table, right-aligned, tabular figures |
| "We're a Vue shop" | No | Stack: Vue 3 with `<script setup>`; no React examples or libraries |

## Anatomy of a rule

```
- 2026-12-13 · Tables with money: totals above the table, right-aligned, tabular figures; never only in a footer row. Reason: finance users scan totals first.
  └─ date   └─ scope                └─ the checkable instruction                                    └─ reason (when given)
```

- **Scope first.** "Tables with money", "Marketing pages", "Primary buttons", "Empty states". A rule without scope gets applied where it hurts.
- **One instruction per rule.** Two instructions become two rules, so one can change without the other.
- **Numbers over adjectives.** "16 px" not "tighter"; "one filled button per view" not "less emphasis".
- **Exceptions inside the rule.** "…except icon-only buttons and toolbar actions".

## Rules that change tokens

When a rule is really a token change, change the token and record why:

```md
## House rules
- 2026-12-13 · Radius: controls and cards 6 px (token radius-md was 12 px). Reason: the product should feel precise, not playful.
```

Then run /ui-verify on the main routes: a token change touches every screen.

## Conflicts

| Situation | Do |
|---|---|
| New rule contradicts an old one | Replace the old line; tell the user "Replaced: …" |
| New rule narrows an old one | Edit the old line's scope; keep one line |
| Rule contradicts the Verified UI standard (e.g. "use 12 px gray helper text" that fails contrast) | Do not save it as is; explain the failing check and offer the nearest passing value |
| Two people on the team give opposite feedback | Ask the user which wins; record the decision with its reason |

## Keeping the list healthy

- **Under 30 rules.** Past that, group by area under small headings (Layout, Type, Color, Motion, Copy, Components).
- **Review stale rules** when the design changes: a rule about a component that no longer exists is noise.
- **No duplicates of the tokens.** If the tokens block already says radius 6 px, the rule only explains the exception or the reason.
- **No one-off fixes.** "The invoice page header should be 32 px" is a fix, not a rule, unless it applies to every page header.

## Finding violations after saving

| Rule area | Search |
|---|---|
| Shadows | `grep -rnE "shadow-(sm|md|lg|xl)\|box-shadow" src app components` |
| Icons on buttons | `grep -rnE "<Button[^>]*(icon\|leftIcon\|startIcon)=" src app components` |
| Radius | `grep -rnE "rounded-(lg\|xl\|2xl\|3xl)\|border-radius:" src app components` |
| Emoji in copy | `grep -rnP "[\x{1F300}-\x{1FAFF}]" src app components` |
| Uppercase labels | `grep -rnE "uppercase\|text-transform: ?uppercase" src app components` |

List the hits with file and line; fix them when the user asked for a broad change.
