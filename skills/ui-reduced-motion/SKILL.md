---
name: ui-reduced-motion
description: Make every animation in the app respect prefers-reduced-motion with designed alternatives, not just disabled motion, and add an in-app motion setting when needed. Use when the user mentions reduced motion, motion sensitivity, vestibular, accessibility for animation, motion settings, or the verify report fails the reduced-motion check.
---

# ui-reduced-motion

Reduced motion means less movement, not less feedback. Every state change stays visible; only the travel goes. People who turn this setting on include those with vestibular disorders, for whom parallax, zooms and large slides cause dizziness and nausea. Generated apps either ignore the setting entirely or kill every transition, so toggles change with no visible feedback and dialogs pop in with no sense of where they came from.

## Gather first

1. Read `design.md` → motion. Missing → run /ui-profile.
2. The motion library (`motion` has `MotionConfig` and `useReducedMotion`; Reanimated has `ReduceMotion`) and any third-party animated widgets (carousels, Lottie, video backgrounds).
3. Turn the setting on in your test browser: Chrome DevTools → Rendering → Emulate CSS `prefers-reduced-motion: reduce`, or the OS setting.

## 1. Find every source

Run /ui-verify: the reduced-motion check lists animations still looping or running over 200 ms under reduce. Then grep:

```bash
grep -rnE "animation|@keyframes|animate\(|motion\.|whileInView|useScroll|parallax|autoplay|lottie|scroll-behavior: smooth|scrollIntoView" \
  --include=*.{tsx,jsx,ts,js,css,scss} src app components styles 2>/dev/null
```

## 2. Replace, do not just remove

| Original | Reduced alternative |
|---|---|
| Slide, scale or rotate on enter and exit | Opacity fade, 150 ms or less |
| Shared element morph | Crossfade between states |
| Parallax, scroll-linked transforms | Static |
| Auto-playing carousel, marquee, video background | Paused, with a play control |
| Looping decorative animation | A static frame |
| Shimmer skeleton | Static skeleton |
| Spinner, indeterminate bar | Static "Loading…" text with `aria-busy`, or a determinate bar that moves only on value changes |
| Smooth scroll to an anchor | Instant jump |
| Swipe gestures | Still work; release snaps without a spring |
| Toggle thumb slide | Instant position change; color still changes |
| Progress bars | Still update (information) |
| Counters | Show the final value at once |

The verify reduced-motion check allows no loops and nothing over 200 ms under reduce, so every row above lands inside it.

## 3. Implement once, globally

A safety net in the global stylesheet:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
  .fade-ok { transition-duration: 150ms !important; }    /* designed fades opt back in */
}
```

That is the safety net, not the design. Important transitions then get their own fades so they still communicate.

One helper used by every animated component:

```ts
export function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setReduce(m.matches || document.documentElement.dataset.motion === 'reduced');
    on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  return reduce;
}
```

With `motion`: `<MotionConfig reducedMotion="user">` at the root turns transform and layout animations off while keeping opacity.

Write motion that opts in, so new code is safe by default:

```css
.dialog[data-state='open'] { animation: fade-in 120ms linear; }   /* base: a fade everyone gets */
@media (prefers-reduced-motion: no-preference) {
  .dialog[data-state='open'] { animation: dialog-in 220ms var(--ease-out); }
}
```

Order matters: the no-preference block comes after the base rule so it wins when motion is allowed.

## 4. In-app setting (animation-heavy apps)

Settings → Accessibility → Motion: System (default), Reduced, Full. Store it, set `data-motion` on `<html>`, and make the CSS and the helper read both the attribute and the media query.

```css
html[data-motion='reduced'] *, html[data-motion='reduced'] *::before, html[data-motion='reduced'] *::after {
  animation-duration: 1ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important;
}
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Ignoring the setting | Vestibular users feel sick | Designed alternatives |
| `* { animation: none }` | State changes vanish; feedback lost | Fades replace movement |
| Spinner still rotating | Fails the no-loop rule | Static text with `aria-busy` |
| Video background keeps playing | Constant motion | Paused with a play control |
| JS animations bypass the CSS net | Library motion keeps running | The shared helper or `MotionConfig` |
| Checking only on load | Hover, scroll and route motion missed | Walk every flow with reduce on |

## Must pass before done

1. The /ui-verify reduced-motion check passes on every route.
2. With reduce on, every state change is still perceivable (walk each flow).
3. The global safety net and the shared helper exist and are used by every animated component.

## Hand off

- /ui-motion-audit for a full review, /ui-a11y for the wider accessibility pass.
- /ui-loading-motion for static loading states.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
