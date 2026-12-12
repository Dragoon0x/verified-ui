---
name: ui-motion-audit
description: Audit every animation in an app and decide for each one to keep, fix or remove, producing a prioritized plan and then applying it. Use when the user asks to audit motion, review animations, find unnecessary animations, the app feels slow, too much animation, improve all animations, or wants a motion roadmap.
---

# ui-motion-audit

Good motion is mostly subtraction. Find every animation, judge it by purpose, then fix or delete.

Read `ui-motion/references/motion-contract.md`.

## 1. Inventory

Collect every animation source:

```bash
grep -rnE "transition|animation|@keyframes|animate\(|motion\.|<motion|framer-motion|useSpring|gsap|lottie|AnimatePresence|whileHover|whileTap|layoutId" --include=*.{tsx,jsx,ts,js,css,scss,vue,svelte} src app components styles 2>/dev/null
```

Then run /ui-verify on the main routes: the motion and reduced-motion findings list runtime animations the grep can miss.

Build the table: file, element, trigger (load, hover, press, scroll, state change, route), property, duration or spring, frequency (how often a typical user sees it per day: rare, daily, constant).

## 2. Judge each row

For each animation answer: what job does it do (feedback, continuity, orientation, attention, or none)?

| Verdict | When |
|---|---|
| Keep | Has a job, meets the contract |
| Fix | Has a job, breaks the contract (too slow, wrong easing, animates layout, ignores reduced motion, not interruptible, wrong origin) |
| Shorten | Has a job but is seen constantly and runs over 150 ms |
| Remove | No job, decorative on a frequent path, delays input, or duplicates another animation |

Bias: when unsure between Keep and Remove for a frequent path, remove.

## 3. Prioritize

Order fixes by: frequency (constant first), then severity (blocks input > layout animation > wrong duration > easing), then effort.

## 4. Present the plan

Show the user a table of the top 15 items with verdicts and one-line reasons, grouped: Remove, Fix, Shorten. Then apply them unless the user asked for the audit only.

For large apps, split the fixes by route and apply one route at a time, running /ui-verify after each.

## 5. Apply

- Remove: delete the animation and any wrapper components that only existed for it.
- Fix: rewrite per the contract, using Kinetiq components where they fit (/ui-motion).
- Shorten: bring under 150 ms or replace with an instant state change plus color feedback.

## Done when

1. Every animation in the inventory has a verdict, and every Remove, Fix and Shorten is applied.
2. Reduced motion honored everywhere.
3. /ui-verify PASS on all audited routes, with the motion findings at zero.
4. Report: counts kept, fixed, shortened, removed.
