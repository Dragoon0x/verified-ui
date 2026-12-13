---
name: ui-motion
description: Add or fix motion using Kinetiq components from the kinetiqui.com shadcn registry and the motion tokens in design.md. Use when the user asks for animation, transitions, micro-interactions, gestures, springs, hover and press feedback, page transitions, or says make it feel alive, smoother, more polished, or the motion feels off.
---

# ui-motion

Assemble motion from tested parts and a shared contract. Motion is not decoration: it gives feedback, keeps continuity, orients people and, rarely, asks for attention. Generated motion fails the same way every time: `transition: all 0.6s ease`, cards that fade up on every scroll, a 1.2 s hero entrance, springs with invented numbers in every file, and nothing under reduced motion.

Read `references/motion-contract.md` first. When someone describes motion in feel words ("floaty", "sluggish", "came from nowhere"), `references/vocabulary.md` maps each word to the parameter that causes it and the change that fixes it. It sets durations, easing, springs, origins and rules for every motion skill. The verify engine enforces the measurable parts.

## Route to the specialist

| Job | Skill |
|---|---|
| Press, hover, toggle, check, copy feedback | /ui-micro |
| Springs, interruption, velocity | /ui-springs |
| Drag, swipe, pull, pinch | /ui-gestures |
| Bottom sheets, drawers | /ui-sheets |
| Dialogs, popovers, menus | /ui-dialogs |
| Toasts and notifications | /ui-toasts |
| Route changes | /ui-page-transitions |
| Element morphing into another (tabs, card to detail) | /ui-shared-layout |
| Lists adding, removing, reordering | /ui-list-motion |
| Scroll-linked and reveal motion | /ui-scroll-motion |
| Skeletons, spinners, progress | /ui-loading-motion |
| Counting numbers, tickers | /ui-number-motion |
| Text reveals, typewriter, streaming text | /ui-text-motion |
| Several elements moving together | /ui-choreography |
| React Native and Expo | /ui-expo-motion |
| Review an app's motion | /ui-motion-audit |
| Jank, dropped frames | /ui-motion-perf |
| Reduced motion support | /ui-reduced-motion |

This skill covers Kinetiq setup, the motion tokens, and anything that fits none of the above.

## Gather first

1. Read `design.md` → `motion` (durations, easing, springs) and `kinetiq`. Missing → run /ui-profile.
2. The motion library already installed (`motion`, `framer-motion`, `react-spring`, `gsap`, `react-native-reanimated`) or none. Never add a second one.
3. What the user wants to feel different, in their words, and on which screens.

## 1. Decide if motion belongs

Motion must do one of four jobs. If it does none, do not add it.

| Job | Example |
|---|---|
| Feedback | A button compresses on press; a toggle snaps |
| Continuity | A card expands into its detail view; a sheet slides from the edge it lives on |
| Orientation | A new item appears where it was added; a removed item collapses |
| Attention | One element pulses once to mark a change |

No motion on paragraphs of text, on every section at page load, or on anything seen 100 times a day that delays the task. Keyboard-triggered actions get no animation or under 100 ms.

## 2. Set up the Kinetiq registry (once)

Check `design.md` → `kinetiq`. If it is null:

```bash
npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json
```

No `components.json`? Run `npx shadcn@latest init` first, or install single items by URL with no config:

```bash
npx shadcn@latest add https://www.kinetiqui.com/r/<slug>.json
```

Use the package manager the project already uses (`pnpm dlx`, `bunx`, `npx`).

## 3. Find the right component

Never guess a slug. Discover it:

1. Fetch the index: `https://www.kinetiqui.com/r/registry.json` (full item list) or `https://www.kinetiqui.com/llms.txt` (plain-text catalog).
2. Pick the item whose description matches the job from step 1.
3. Install: `npx shadcn@latest add @kinetiq/<slug>`.

If the shadcn CLI is unavailable, follow the registry fetch flow: fetch `/r/<slug>.json`, write each `file.content` to its `file.path`, install `dependencies` with the project's package manager, then resolve each URL in `registryDependencies` the same way.

Kinetiq components share five named springs: flick, snap, glide, drift, recoil. Read their definitions in the installed source before tuning anything and reuse those names instead of inventing spring values.

## 4. Motion tokens

Put the tokens in one place and import them everywhere:

```css
:root {
  --dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 320ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}
```

```ts
export const springs = {
  snappy:  { type: 'spring', stiffness: 500, damping: 40, mass: 1 },
  default: { type: 'spring', stiffness: 380, damping: 34, mass: 1 },
  soft:    { type: 'spring', stiffness: 260, damping: 30, mass: 1 },
} as const;
```

## 5. When no Kinetiq component fits

Write the motion yourself within the contract:

- Durations from the tokens. Enter uses base, exit uses fast. Exits are always faster than entries.
- Easing: ease-out to enter, ease-in-out to move on screen, linear only for progress and spinners.
- Animate `transform` and `opacity` only. Size changes with FLIP or the library's `layout`; height reveals with `grid-template-rows: 0fr → 1fr`.
- Name exact properties. Never `transition: all`.
- Interruptible: a second trigger mid-animation reverses from the current position; springs for anything people can interrupt or drag.
- Stagger lists at 20 to 40 ms per item, capped at 6 items; the rest arrive together.
- Origins: popovers scale from their trigger from 0.96, never from 0.

```css
.popover { transform-origin: var(--radix-popover-content-transform-origin, top left); }
@media (prefers-reduced-motion: no-preference) {
  .popover[data-state='open'] { animation: pop-in var(--dur-base) var(--ease-out); }
  .popover[data-state='closed'] { animation: pop-out var(--dur-fast) var(--ease-out); }
}
@keyframes pop-in { from { opacity: 0; transform: scale(0.96); } }
@keyframes pop-out { to { opacity: 0; transform: scale(0.98); } }
```

## 6. Reduced motion

Every animation you add or install respects `prefers-reduced-motion`:
- CSS: wrap movement in `@media (prefers-reduced-motion: no-preference)`.
- `motion` and `framer-motion`: `useReducedMotion()` and swap movement for an opacity fade of 150 ms or less.
- No loops under reduced motion. State changes stay visible.

Check that each installed Kinetiq component handles it. If one does not, wrap it. Details in /ui-reduced-motion.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `transition: all 0.6s ease` | Animates layout by accident, too slow, wrong curve | Named properties, token durations |
| Fade-up on every section | Content waits for decoration; repeat visits feel slow | Motion only where it does a job |
| Spring numbers in each file | Motion feels inconsistent | One spring set, imported |
| `scale(0)` entrances | Elements appear from nowhere | Scale from 0.96 at the trigger |
| Exit as slow as entry | The UI feels sticky | Exit faster |
| Two motion libraries | Bundle size and conflicting timing | One library |

## Must pass before done

1. /ui-verify passes on the affected routes, including the motion and reduced-motion checks.
2. In the visual judge, motion adds no second focal point.
3. Each animation names its job (feedback, continuity, orientation, attention) in a comment.

## Hand off

Report which Kinetiq items you installed (with slugs), which motion you wrote by hand and why no component fit, then route the remaining jobs to the specialists in the table above. Finish with /ui-motion-audit when the change touched more than one screen.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
