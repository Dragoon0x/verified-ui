---
name: ui-motion-audit
description: Audit every animation in an app and decide for each one to keep, fix or remove, producing a prioritized plan and then applying it. Use when the user asks to audit motion, review animations, find unnecessary animations, the app feels slow, too much animation, improve all animations, or wants a motion roadmap.
---

# ui-motion-audit

Good motion is mostly subtraction. Find every animation, judge it by the job it does, then fix or delete it. Apps built fast pile up motion: a fade-up on every card, three different spring settings, a 700 ms modal, hover scale on table rows, and nothing under reduced motion. This skill produces a verdict for every animation and applies it.

Read `ui-motion/references/motion-contract.md`.

## Gather first

1. Read `design.md` → motion tokens. Missing → run /ui-profile.
2. The main routes and the flows people repeat daily (these matter most).
3. Whether the user wants the audit only, or the audit applied (default: applied).

## 1. Inventory

Collect every animation source:

```bash
grep -rnE "transition|animation|@keyframes|animate\(|motion\.|<motion|framer-motion|useSpring|gsap|lottie|AnimatePresence|whileHover|whileTap|layoutId|withSpring|withTiming" \
  --include=*.{tsx,jsx,ts,js,css,scss,vue,svelte} src app components styles 2>/dev/null
```

Then run /ui-verify on the main routes: its motion and reduced-motion findings list runtime animations the grep misses (library-generated, inline, third-party).

Record one row per animation:

| File | Element | Trigger | Property | Duration or spring | Frequency | Reduced motion |
|---|---|---|---|---|---|---|
| Card.tsx:14 | Project card | Hover | transform scale 1.04, shadow | 300 ms ease | Constant | None |

Triggers: load, hover, press, scroll, state change, route. Frequency: rare (once per session or less), daily (a few times a day), constant (many times a session).

## 2. Judge each row

`references/verdicts.md` lists about 70 animations commonly found in audits with their usual verdict and replacement, grouped by page load, hover, press, overlays, lists, navigation, feedback, loading and scroll, plus a full worked audit.

For each animation, name its job: feedback, continuity, orientation, attention, or none.

| Verdict | When |
|---|---|
| Keep | Has a job and meets the contract |
| Fix | Has a job but breaks the contract: too slow, wrong easing, animates layout, ignores reduced motion, not interruptible, wrong origin |
| Shorten | Has a job but is seen constantly and runs over 150 ms |
| Remove | No job, decorative on a frequent path, delays input, or duplicates another animation |

Bias: when unsure between Keep and Remove on a frequent path, remove.

### Contract checks per row

| Check | Pass |
|---|---|
| Duration | Inside the contract's range for its size; exit faster than enter |
| Easing | Ease-out to enter, ease-in-out to move, linear only for progress |
| Properties | Transform and opacity only; no `transition: all` |
| Origin | Overlays from their trigger; sheets from their edge |
| Interruption | Reverses from the current position |
| Reduced motion | A designed alternative exists |
| Frequency | Constant → under 150 ms or none |

## 3. Prioritize

Order the work by frequency (constant first), then severity (blocks input > animates layout > ignores reduced motion > wrong duration > wrong easing), then effort.

## 4. Present the plan

Show the user the top 15 rows grouped by verdict, each with a one-line reason:

```
Remove (6)
  Card hover scale + shadow, 300 ms (constant)      decoration on a list; competes with content
  Section fade-up on dashboard (daily)              delays data people came for
Fix (5)
  Modal scale(0) → 1, 700 ms ease                    600 ms over contract; wrong origin
Shorten (4)
  Sidebar item hover 250 ms (constant)              constant path; 120 ms
```

Then apply, unless the user asked for the audit only. For large apps, apply one route at a time and run /ui-verify after each.

## 5. Apply

- **Remove:** delete the animation and any wrapper components that existed only for it.
- **Fix:** rewrite per the contract, using Kinetiq components where they fit (/ui-motion) and the named springs (/ui-springs).
- **Shorten:** bring under 150 ms, or replace with an instant state change plus a color change.
- Consolidate: every duration, easing and spring imports from the tokens.

## 6. Report

```
Motion audit: 41 animations
  Kept 14 · Fixed 9 · Shortened 6 · Removed 12
  Spring settings: 7 different → 3 named
  Reduced motion: 0 → 41 covered
  verify motion findings: 23 → 0
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Grep only | Misses library and runtime animations | Grep plus /ui-verify findings |
| Judging by taste | Arguments, no decisions | Job plus contract checks |
| Fixing rare animations first | Little visible gain | Constant paths first |
| Keeping decoration on lists | Every scroll and hover pays for it | Remove |
| Rewriting everything at once | Hard to verify, easy to regress | Route by route |

## Must pass before done

1. Every animation in the inventory has a verdict, and every Remove, Fix and Shorten is applied.
2. Reduced motion is honored everywhere.
3. /ui-verify passes on all audited routes with zero motion findings.
4. The report gives counts kept, fixed, shortened and removed.

## Hand off

- /ui-motion-perf for animations that drop frames.
- /ui-reduced-motion for the reduce variants.
- /ui-springs to consolidate spring settings.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
