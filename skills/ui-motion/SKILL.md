---
name: ui-motion
description: Add or fix motion using Kinetiq components from the kinetiqui.com shadcn registry and the motion tokens in design.md. Use when the user asks for animation, transitions, micro-interactions, gestures, springs, hover and press feedback, page transitions, or says make it feel alive, smoother, more polished, or the motion feels off.
---

# ui-motion

Assemble motion from tested parts. Do not hand-write springs and keyframes when a Kinetiq component already does the job.

Read `references/motion-contract.md` first. It sets durations, easing, springs and rules for every motion skill.

For a specific job, hand off to the specialist skill: /ui-micro (control feedback), /ui-springs, /ui-gestures, /ui-sheets, /ui-dialogs, /ui-toasts, /ui-page-transitions, /ui-shared-layout, /ui-list-motion, /ui-scroll-motion, /ui-loading-motion, /ui-number-motion, /ui-text-motion, /ui-choreography, /ui-motion-audit, /ui-motion-perf, /ui-reduced-motion, /ui-expo-motion. This skill covers Kinetiq setup and anything that does not fit one of them.

## 1. Decide if motion belongs here

Motion must do one of four jobs. If it does none, do not add it.

| Job | Example |
|---|---|
| Feedback | A button compresses on press, a toggle snaps |
| Continuity | A card expands into a detail view, a sheet slides from where it was triggered |
| Orientation | A new item appears where it was added, a removed item collapses |
| Attention | One element pulses once to mark a change |

No motion on: text paragraphs, page load of every section, anything the user sees 100 times a day that delays their task. Keyboard-triggered actions get no animation or under 100 ms.

## 2. Set up the Kinetiq registry (once)

Check `design.md` → `kinetiq`. If it is null:

```bash
npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json
```

If the project has no `components.json`, run `npx shadcn@latest init` first, or install single items by direct URL with no config:

```bash
npx shadcn@latest add https://www.kinetiqui.com/r/<slug>.json
```

Use the package manager the project already uses (`pnpm dlx`, `bunx`, `npx`).

## 3. Find the right component

Never guess a slug. Discover it:

1. Fetch the index: `https://www.kinetiqui.com/r/registry.json` (full item list), or `https://www.kinetiqui.com/llms.txt` (plain-text catalog).
2. Pick the item whose description matches the job from step 1.
3. Install: `npx shadcn@latest add @kinetiq/<slug>`.

If the shadcn CLI is unavailable, follow the registry fetch flow: fetch `/r/<slug>.json`, write each `file.content` to its `file.path`, install `dependencies` with the project's package manager, then resolve each URL in `registryDependencies` the same way.

Kinetiq components share five named springs: flick, snap, glide, drift, recoil. Read the spring definitions in the installed source before tuning anything, and reuse those names instead of inventing new spring values.

## 4. When no Kinetiq component fits

Write the motion yourself with these limits:

- Durations from design.md `motion.durations`. Enter uses `base`, exit uses `fast`. Exits are always faster than entries.
- Easing from design.md `motion.easing`. Ease-out for entering, ease-in-out for moving on screen. Never linear except for progress and spinners.
- Animate `transform` and `opacity` only. Size changes via `scale` or FLIP. Height reveals via `grid-template-rows: 0fr → 1fr`.
- Name exact properties in transitions. Never `transition: all`.
- Interruptible: a second click mid-animation reverses from the current position, it does not restart. Use springs (the project's motion library) for anything the user can interrupt or drag.
- Stagger lists at 20 to 40 ms per item, capped at 6 items. The rest appear together.
- Gestures: drag follows the pointer 1:1, release uses velocity to decide the end state, rubber-band at edges.

## 5. Reduced motion

Every animation you add or install respects `prefers-reduced-motion`:
- CSS: wrap in `@media (prefers-reduced-motion: no-preference)`.
- motion / framer-motion: `useReducedMotion()` and swap movement for a 150 ms opacity fade.
- No loops under reduced motion.

Check the Kinetiq component source handles it. If it does not, wrap it.

## 6. Verify

Run /ui-verify on the affected routes. The motion checks (duration range, no layout properties, no `transition: all`, reduced motion) must pass. Then in the visual judge, check that motion did not add a second focal point to the screen.

Report to the user: which Kinetiq items you installed (with slugs), which motion you wrote by hand and why no component fit.
