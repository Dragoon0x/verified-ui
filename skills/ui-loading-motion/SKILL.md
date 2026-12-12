---
name: ui-loading-motion
description: Design loading motion including skeletons, spinners, progress bars, optimistic updates and button pending states so waiting feels shorter and nothing shifts. Use when the user asks for loading states, skeletons, spinners, progress indicators, shimmer, optimistic UI, or says the app feels slow or flashes while loading.
---

# ui-loading-motion

The best loading state is one the user never notices. The second best tells them exactly what is coming.

Read `ui-motion/references/motion-contract.md`. For which states each view needs, see /ui-empty-states; this skill owns how waiting looks and moves.

## Choose by expected wait

| Wait | Treatment |
|---|---|
| Under 150 ms | Nothing. Delay any indicator by 150 ms so fast responses never flash |
| 150 ms to 1 s | Skeleton for content areas, inline spinner for buttons |
| 1 to 4 s | Skeleton plus subtle shimmer |
| Over 4 s, known length | Determinate progress bar with percentage or step label |
| Over 4 s, unknown | Progress with stages ("Uploading", "Processing", "Almost done") |
| User action that usually succeeds | Optimistic update, no indicator |

Once shown, keep an indicator up for at least 400 ms so it does not blink.

## Skeletons

- Match the final layout exactly: same block sizes, same grid, same number of rows as the typical result (8 to 10 for lists). Text lines at 60 to 90 percent widths, varied.
- Color: the surface token, 1 step from background. No borders.
- Shimmer: a gradient band moving with `transform: translateX()` across a pseudo-element, 1.4 to 1.8 s per cycle, linear. Off under reduced motion.
- Content replaces the skeleton with a 120 ms crossfade. No movement, no layout shift.

## Spinners and progress

- Spinner: 16 px inline, 20 to 24 px standalone, rotation 700 to 900 ms linear, stroke in the current text color.
- Button pending: label crossfades to spinner plus "Saving…", button width locked with `min-width` measured before the change, `aria-busy="true"`, disabled.
- Progress bar: `transform: scaleX()` from the left, transitions between values 200 ms ease-out. Indeterminate bar: a 30 percent segment sliding, 1.2 s linear.

## Optimistic updates

Apply the change immediately with its final look. On failure: revert with the same motion reversed, show an inline error with Retry. Never optimistic for payments, deletes of shared data, or anything irreversible.

## Reduced motion

No shimmer, no sliding indeterminate bar (use a pulsing opacity 0.6 → 1 at 1.2 s, or static text "Loading…"). Spinners may keep rotating (they indicate activity) but slow to 1.5 s.

## Done when

1. Each async view has the right treatment for its expected wait.
2. Throttled network (Fast 3G) shows no flashes, no layout shift, no blank screens.
3. /ui-verify PASS with loading states forced, CLS under 0.1.
