---
name: ui-loading-motion
description: Design loading motion including skeletons, spinners, progress bars, optimistic updates and button pending states so waiting feels shorter and nothing shifts. Use when the user asks for loading states, skeletons, spinners, progress indicators, shimmer, optimistic UI, or says the app feels slow or flashes while loading.
---

# ui-loading-motion

The best loading state is one people never notice. The second best tells them exactly what is coming. Generated loading UI fails with a full-page spinner for every request, skeletons that do not match the content (so everything jumps when data lands), spinners that flash for 50 ms, buttons that shrink when their label becomes a spinner, and shimmer that keeps going under reduced motion.

Read `ui-motion/references/motion-contract.md`. For which states each view needs, see /ui-empty-states; this skill owns how waiting looks and moves.

## Gather first

1. Read `design.md` → surface tokens, motion. Missing → run /ui-profile.
2. **Every async view and action** with its typical and worst wait (check the network panel at Fast 4G and Slow 4G).
3. The data layer's pending flags (`isPending`, `isFetching`, Suspense boundaries) so loading UI hooks into them, not timers.

## 1. Choose by expected wait

| Wait | Treatment |
|---|---|
| Under 150 ms | Nothing. Delay any indicator by 150 ms so fast responses never flash |
| 150 ms to 1 s | Skeleton for content areas, inline progress for buttons |
| 1 to 4 s | Skeleton with a subtle shimmer |
| Over 4 s, known length | Determinate progress with a percentage or step label |
| Over 4 s, unknown | Progress with stages ("Uploading", "Processing", "Almost done") |
| A user action that usually succeeds | Optimistic update, no indicator |

Once shown, an indicator stays up at least 400 ms so it never blinks.

```ts
function useDelayedFlag(on: boolean, delay = 150, minVisible = 400) {
  const [show, setShow] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    if (on) { const t = setTimeout(() => { shownAt.current = Date.now(); setShow(true); }, delay); return () => clearTimeout(t); }
    const left = Math.max(0, minVisible - (Date.now() - shownAt.current));
    const t = setTimeout(() => setShow(false), show ? left : 0); return () => clearTimeout(t);
  }, [on]);
  return show;
}
```

## 2. Skeletons

- Match the final layout exactly: the same block sizes, grid and row count as a typical result (8 to 10 for lists). Text lines at varied widths between 60 and 90 percent.
- Color: the surface token, one step from the background. No borders.
- Shimmer: a gradient band moved with `transform: translateX()` on a pseudo-element, 1.4 to 1.8 s per cycle, linear. Off under reduced motion.
- Content replaces the skeleton with a 120 ms crossfade. No movement, no layout shift.

```css
.skeleton { position: relative; overflow: hidden; background: var(--color-surface-2); border-radius: var(--radius-sm); }
@media (prefers-reduced-motion: no-preference) {
  .skeleton::after { content: ''; position: absolute; inset: 0; transform: translateX(-100%);
    background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--color-surface) 60%, transparent), transparent);
    animation: shimmer 1.6s linear infinite; }
}
@keyframes shimmer { to { transform: translateX(100%); } }
```

## 3. Spinners, buttons and progress

| Element | Spec |
|---|---|
| Spinner | 16 px inline, 20 to 24 px standalone; one rotation per 700 to 900 ms, linear; stroke in the current text color |
| Button pending | The label crossfades to a spinner plus "Saving…"; width locked with a `min-width` measured before the change; `aria-busy="true"`; disabled |
| Progress bar | `transform: scaleX()` from the left; value changes transition over 200 ms ease-out; `role="progressbar"` with `aria-valuenow` |
| Indeterminate bar | A 30 percent segment sliding across, 1.2 s linear loop |

```tsx
<button className="btn btn-primary" disabled={pending} aria-busy={pending} style={{ minWidth: width }}>
  <span className="swap" data-state={pending ? 'b' : 'a'}>
    <span>Save changes</span>
    <span><Spinner aria-hidden="true" /> Saving…</span>
  </span>
</button>
```

## 4. Optimistic updates

Apply the change at once with its final look. On failure, revert with the same motion reversed and show an inline error with Retry. Never optimistic for payments, deletes of shared data, or anything irreversible.

## 5. Reduced motion

The verify reduced-motion check allows no loops. Under reduce:
- No shimmer: a static skeleton.
- No spinning or sliding: show "Loading…" or "Saving…" text with `aria-busy`, or a determinate bar that only moves when the value changes.
- State changes stay visible (labels swap, bars fill).

```css
@media (prefers-reduced-motion: reduce) {
  .spinner { animation: none; }
  .spinner + .label::after { content: '…'; }
}
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Full-page spinner | Blocks everything; no idea what is coming | Skeletons in place |
| Skeleton shaped unlike the content | Layout jumps when data lands | Match the final layout |
| Spinner shown at 0 ms | Flashes on fast responses | 150 ms delay, 400 ms minimum |
| Button shrinks to a spinner | Neighbors shift; looks broken | Locked width |
| Shimmer under reduced motion | Fails verify, distracts | Static skeleton |
| Optimistic delete of shared data | Others see data vanish, then return | Confirm or undo |

## Must pass before done

1. Each async view has the treatment for its expected wait.
2. A throttled run (`verify --throttle slow-4g`) shows no flashes, no blank screens, and layout shift under 0.1.
3. /ui-verify passes with loading states forced, including the reduced-motion check.

## Hand off

- /ui-empty-states for which states each view needs.
- /ui-layout-shift to prove skeletons reserve the right space.
- /ui-micro for button feedback around the pending state.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
