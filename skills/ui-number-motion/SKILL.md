---
name: ui-number-motion
description: Animate changing numbers, counters, prices, stats, timers and chart values so changes are noticed and readable, with tabular figures and no layout jitter. Use when the user asks for animated counters, number tickers, rolling digits, count up, animated stats, live prices, or chart animations.
---

# ui-number-motion

Animate a number to show that it changed and which way. Never make people wait to read it. Generated counters fail by counting up from zero for 2 s on every page load, jittering sideways because digits have different widths, pushing neighbors around as the value grows, and announcing every intermediate frame to screen readers.

Read `ui-motion/references/motion-contract.md`.

## Gather first

1. Read `design.md` → type (does the font have tabular figures?), motion. Missing → run /ui-profile.
2. **Each animated value:** what it measures, its range and longest formatted form, how often it changes, and whether people are waiting for it.
3. Locale and currency for formatting.

## 1. When to animate

| Situation | Treatment |
|---|---|
| The value changes while people watch (live price, cart total, votes) | Animate the change |
| The value appears on page load | Show it at once. An optional count up only on marketing pages, once, 400 ms |
| Many values update together (tables, tickers) | Flash the changed cell background; no digit motion |
| Timer or countdown | Update each second without animation, tabular figures |

## 2. Techniques

| Technique | Best for | Spec |
|---|---|---|
| Rolling digits | Small integers, prices | Each digit is a column of 0 to 9 moved with `translateY(-n × 1em)`; snappy spring or 300 ms ease-out; unchanged digits stay still; roll direction follows the change |
| Tween | Large numbers, stats | Interpolate over 400 ms ease-out with `requestAnimationFrame`, formatting every frame with `Intl.NumberFormat` |
| Delta flash | Any live value | Show the delta ("+12") beside the value; it holds 800 ms, then fades over 400 ms; colored by direction and signed |

Tween with interruption (starts from the value on screen, not the old target):

```ts
function useTween(target: number, ms = 400) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(target); return; }
    const start = performance.now(), a = from.current;
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - t, 3);   // ease-out cubic
      const v = a + (target - a) * e; from.current = v; setShown(v);
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}
```

Rendering with reserved width and one announcement:

```tsx
const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
<span className="figure" style={{ minWidth: `${fmt.format(maxValue).length}ch` }}>
  <span aria-hidden="true">{fmt.format(useTween(total))}</span>
  <span className="sr-only" aria-live="polite">{fmt.format(total)}</span>
</span>
```

```css
.figure { display: inline-block; text-align: right; font-variant-numeric: tabular-nums; }
.delta { animation: delta-fade 400ms var(--ease-out) 800ms both; }
@keyframes delta-fade { to { opacity: 0; } }
```

## 3. Rules

1. `font-variant-numeric: tabular-nums` always, so digits keep their width.
2. Reserve width for the longest expected value (`min-width` in `ch`) so nothing around it moves.
3. Screen readers get only the final value: the animated text is `aria-hidden`, a hidden live region holds the real value (only for values people are waiting on).
4. One format per value: separators, currency, fixed decimals.
5. Direction color (gain, loss) always pairs with a sign or arrow.
6. Charts: animate on first reveal only (bars grow with `scaleY` from the baseline, lines draw with `stroke-dashoffset`, 400 ms). Data updates transition between states over 300 ms and never replay from zero.
7. CSS durations stay within 100 to 400 ms (the verify motion range); longer holds use a delay, not a duration.

## 4. Reduced motion

Values change instantly. The delta stays as a color and sign for 1.2 s, with no movement.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Count up from 0 on every load | People wait 2 s to read a number | Show it; count up once at most |
| Proportional digits | The number jitters sideways | Tabular figures |
| No reserved width | Neighbors shift as digits are added | `min-width` in `ch` |
| `aria-live` on the animated text | Screen readers read every frame | Hidden final value only |
| Tween restarts from the old target | Jumps when values change quickly | Start from the value on screen |
| Green and red only | Invisible to color-blind users | Sign or arrow too |

## Must pass before done

1. Every animated value has tabular figures and reserved width; nothing around it moves.
2. Rapid successive changes animate from the value on screen, not the old target.
3. /ui-verify passes on affected routes, including reduced motion.

## Hand off

- /ui-charts for chart reveals, /ui-pricing for period toggles.
- /ui-typography for figure styles, /ui-scroll-motion for reveal triggers.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
