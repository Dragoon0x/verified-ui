---
name: ui-motion-perf
description: Make animations run at a steady 60 fps or higher by moving work to the compositor, removing layout thrash and measuring frame drops. Use when the user says animations are janky, stutter, lag, drop frames, feel heavy on mobile, scrolling is choppy, or asks to optimize animation performance.
---

# ui-motion-perf

Smooth motion is a budget: 16.7 ms per frame at 60 Hz, 8.3 ms at 120 Hz. Spend it on the compositor, not on layout.

## 1. Measure first

Record a Chrome Performance trace of the janky interaction with 4× CPU slowdown. Or run this in the page during the interaction:

```js
let last = performance.now(), drops = 0;
(function tick(t) { if (t - last > 20) drops++; last = t; requestAnimationFrame(tick); })(last);
setTimeout(() => console.log('frames over 20ms:', drops), 3000);
```

Write down: which animation, frames over 20 ms, and the main thread activity in the trace (Layout, Recalculate Style, Paint, scripting).

## 2. Fix by cause

| Cause in trace | Fix |
|---|---|
| Layout during animation | Animate `transform` instead of `top/left/width/height/margin`. Use FLIP for size changes |
| Forced reflow (read after write in a loop) | Batch reads, then writes. Read rects once before the animation |
| Large paints | Promote the moving element: `will-change: transform` set just before and removed after. Avoid animating `box-shadow`; animate the opacity of a pseudo-element that holds the shadow instead |
| Filters and blur | Avoid animating `filter: blur()` and `backdrop-filter` on large areas. Pre-render or fade between states |
| JS-driven per-frame updates | Use CSS transitions or WAAPI (runs off the main thread for transform and opacity). Motion library: prefer its hardware-accelerated path, avoid `onUpdate` that sets React state |
| React re-render per frame | Use motion values or refs, never `useState` inside an animation loop |
| Scroll listeners | Replace with IntersectionObserver or CSS scroll-driven animations; listeners must be `passive: true` |
| Too many animated nodes | Animate a container, not 200 children. Cap staggered items at 6 |
| Heavy images during motion | Decode before animating: `await img.decode()` |

## 3. Rules

1. `will-change` only on elements about to move, never set globally.
2. Layer count: check the Layers panel; no more than a few dozen promoted layers.
3. Animations triggered on load wait for `document.fonts.ready` and the first paint so they do not compete with hydration.
4. Test on a real mid-range Android device or with 4× CPU throttle.

## 4. Re-measure

Repeat the trace. Target: 0 frames over 20 ms during the interaction at 4× slowdown, or at least a 90 percent reduction.

## Done when

1. Before and after numbers recorded for each fixed interaction.
2. /ui-verify PASS: no layout properties animated.
