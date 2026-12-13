---
name: ui-motion-perf
description: Make animations run at a steady 60 fps or higher by moving work to the compositor, removing layout thrash and measuring frame drops. Use when the user says animations are janky, stutter, lag, drop frames, feel heavy on mobile, scrolling is choppy, or asks to optimize animation performance.
---

# ui-motion-perf

Smooth motion is a budget: 16.7 ms per frame at 60 Hz, 8.3 ms at 120 Hz. Spend it on the compositor, not on layout. Janky motion almost always comes from a short list of causes: animating layout properties, reading layout inside a loop, setting React state every frame, painting large shadows or blurs, and scroll listeners. Measure, fix the cause, measure again.

## Gather first

1. **The janky interaction,** exactly: which screen, which trigger, which device.
2. The motion library and rendering stack (React, Vue, Svelte; `motion`, GSAP, CSS).
3. A slow test setup: Chrome with 4× CPU slowdown, or a real mid-range Android phone.

## 1. Measure first

Record the interaction with the frame recorder. It plays the steps in a real browser at 4× CPU slowdown and reports long frames, dropped frames, the worst frame, long animation frames with their scripts, and main-thread time split into layout, style and script:

```bash
echo '[{"click":"#open-board"},{"drag":[".card:first-child",0,320]},{"wait":800}]' > drag.json
node "$VUI/ui-motion-perf/scripts/frames.mjs" --url http://localhost:3000 --route /board --steps drag.json --label before
```

```
Frames · / @375px · 4× CPU · 2 steps
  14 long frames (over 25 ms) of 80 · 43 dropped · worst 100 ms · p95 83.3 ms
  main thread: layout 714 ms · style 22 ms · script 50 ms · biggest: layout + style 736 ms (132 layouts, 138 style recalcs)
```

That output is real: the repo's test fixture animates a panel's `height` and reads layout after each write, so layout dominates the main thread.

Steps use the same format as /ui-layout-shift (`click`, `hover`, `type`, `press`, `wait`, `waitFor`, `scroll`) plus `drag: [selector, dx, dy]`. With no steps it records a slow scroll down and back up, which catches choppy scrolling. Exit codes: 0 within the long-frame budget (`--budget`, default 2), 1 over, 2 setup problem.

Then record a Chrome Performance trace of the same interaction to find the exact function or rule. `references/trace-guide.md` explains what each block in the trace means and the fix for each, plus layer costs and framework hot spots.

In the field, the Long Animation Frames API reports frames over 50 ms with the scripts inside them:

```js
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) if (e.duration > 50) console.log('long frame', Math.round(e.duration), e.scripts?.[0]?.sourceURL);
}).observe({ type: 'long-animation-frame', buffered: true });
```

## 2. Fix by cause

| Cause in the trace | Fix |
|---|---|
| Layout during animation | Animate `transform` instead of `top`, `left`, `width`, `height`, `margin`. FLIP for size changes |
| Forced reflow (read after write in a loop) | Batch reads, then writes. Read rects once before the animation starts |
| Large paints | Promote the moving element with `will-change: transform` just before and remove it after. Do not animate `box-shadow`; fade a pseudo-element that holds the shadow |
| Filters and blur | Avoid animating `filter: blur()` and `backdrop-filter` over large areas; crossfade between pre-rendered states |
| JavaScript per frame | CSS transitions or WAAPI, which run on the compositor for transform and opacity. In the motion library, avoid `onUpdate` that sets React state |
| React re-render per frame | Motion values or refs, never `useState` inside an animation loop |
| Scroll listeners | IntersectionObserver or CSS scroll-driven animations; any remaining listener is `{ passive: true }` and never reads layout |
| Too many animated nodes | Animate a container, not 200 children; cap staggers at 6 |
| Heavy images entering | Decode before animating: `await img.decode()` |
| Animations at load competing with hydration | Start after `document.fonts.ready` and the first paint |

Shadow without painting every frame:

```css
.card { position: relative; transition: transform 160ms var(--ease-out); }
.card::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--shadow-lg); opacity: 0; transition: opacity 160ms var(--ease-out); }
@media (hover: hover) and (pointer: fine) { .card:hover::after { opacity: 1; } }
```

`will-change` only for the duration of the motion:

```ts
el.style.willChange = 'transform';
const anim = el.animate(frames, timing);
anim.finished.then(() => { el.style.willChange = ''; });
```

## 3. Rules

1. `will-change` only on elements about to move, never set globally.
2. Check the Layers panel: a few dozen promoted layers at most.
3. Load-time animations wait for fonts and first paint.
4. Test on a real mid-range Android phone or with 4× CPU slowdown; a fast laptop hides everything.
5. Layout shift during motion counts as jank too: /ui-layout-shift with steps catches it.

## 4. Re-measure

Repeat the same recording with `--compare`. Target: zero long frames during the interaction at 4× slowdown, or at least a 90 percent reduction.

```bash
node "$VUI/ui-motion-perf/scripts/frames.mjs" --url http://localhost:3000 --route /board --steps drag.json --label after --compare .verified-ui/frames/before.json
```

```
Frames · / @375px · 4× CPU · 2 steps
  1 long frame (over 25 ms) of 115 · 1 dropped · worst 33 ms · p95 16.7 ms
  main thread: layout 0 ms · style 4 ms · script 14 ms · biggest: script 14 ms
  compare: long frames 14 → 1 · dropped 43 → 1 · worst 100 → 33 ms · layout 714 → 0 ms
```

The same fixture after the fix: the panel opens with `transform: scaleY()` and nothing reads layout during the motion.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `* { will-change: transform }` | Hundreds of layers, memory spikes | Only while moving |
| Animating `height` with a spring | Layout every frame | Transform or grid rows |
| Testing on a fast laptop | Jank only shows on phones | 4× slowdown or a real phone |
| Fixing without a trace | Guesswork | Measure, then fix the cause |
| Blur on a full-screen backdrop | Heavy paint every frame | Solid tint, or blur a small area |

## Must pass before done

1. Before and after recordings exist for each fixed interaction (`.verified-ui/frames/*.json`), with the compare line in the report.
2. /ui-verify passes: no layout properties animated.
3. The interaction holds 0 long frames at 4× slowdown (or 90 percent fewer).

## Hand off

- /ui-shared-layout for FLIP rewrites, /ui-scroll-motion for scroll effects.
- /ui-layout-shift when content moves during motion.
- /ui-expo-motion for React Native performance.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
