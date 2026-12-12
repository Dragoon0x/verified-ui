---
name: ui-number-motion
description: Animate changing numbers, counters, prices, stats, timers and chart values so changes are noticed and readable, with tabular figures and no layout jitter. Use when the user asks for animated counters, number tickers, rolling digits, count up, animated stats, live prices, or chart animations.
---

# ui-number-motion

Animate a number to show that it changed and in which direction. Never make the user wait to read it.

Read `ui-motion/references/motion-contract.md`.

## When to animate

| Situation | Treatment |
|---|---|
| Value changes while the user watches (live price, cart total, vote count) | Animate the change |
| Value appears on page load | Show it immediately. Optional count up only on marketing pages, once, under 800 ms |
| Many values update at once (tables, tickers) | Flash the changed cell background 600 ms, no digit motion |
| Timer, countdown | Update each second without animation, tabular figures |

## Techniques

**Rolling digits (best for small integers, prices):** each digit is a column of 0 to 9 translated with `transform: translateY(-n * 1em)`, snappy spring or 300 ms ease-out. Unchanged digits stay still. Direction of roll matches the direction of change.

**Tween (best for large numbers, stats):** interpolate the value over 600 to 800 ms ease-out with `requestAnimationFrame`, format every frame with `Intl.NumberFormat`. Use the motion library's `animate(from, to)` or a 20-line rAF loop.

**Delta flash:** on change, show the delta ("+12") above the value for 1.2 s, colored by direction, then fade.

## Rules

1. `font-variant-numeric: tabular-nums` always, so digits do not shift width.
2. Reserve width for the longest expected value (`min-width` in `ch`) so surrounding layout never moves.
3. Screen readers get only the final value: wrap the animated element in `aria-hidden="true"` and put the real value in a visually hidden span with `aria-live="polite"` (only for values the user is waiting on).
4. Format consistently: thousands separators, currency, decimals fixed per value.
5. Color for direction (gain or loss) is paired with a sign or arrow.
6. Charts: animate on first reveal only (bars grow with `scaleY` from the baseline 500 ms, lines draw with stroke-dashoffset 600 ms). Data updates transition between states 300 ms, never replay from zero.

## Reduced motion

Values change instantly. Delta flashes remain as a color change for 1.2 s with no movement.

## Done when

1. Every animated value has tabular figures and reserved width; nothing around it moves.
2. Rapid successive changes animate from the current displayed value, not the old target.
3. /ui-verify PASS on affected routes.
