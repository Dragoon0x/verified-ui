# Reading a performance trace for motion

`scripts/frames.mjs` tells you whether an interaction drops frames and which kind of work dominates. A trace tells you exactly which function, style rule or element is responsible. Use the recorder to find and prove; use the trace to diagnose.

## The frame budget

| Refresh rate | Budget per frame | What fits |
|---|---|---|
| 60 Hz | 16.7 ms | Input handling, script, style, layout, paint and compositing together |
| 90 Hz | 11.1 ms | |
| 120 Hz (ProMotion, many Android phones) | 8.3 ms | Only compositor-driven animation reliably fits |

The browser needs part of each frame for its own work, so script inside a frame should stay well under half the budget. A frame that misses the budget is shown late; the recorder counts each missed vsync as a dropped frame.

## What runs where

| Work | Thread | Animating it costs |
|---|---|---|
| `transform`, `opacity` | Compositor (after the first frame) | Almost nothing per frame, if the element has its own layer |
| `filter` on a small layer | Compositor in Chromium for many filters | Cheap when small; heavy over large areas |
| `clip-path` | Main thread paint in most cases | Moderate; fine on small elements |
| Colors, `background`, `box-shadow`, `border-radius` | Main thread paint | Paint per frame; heavy on large elements |
| `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size` | Main thread layout, then paint | Layout per frame for the element and everything it pushes |
| Anything in `requestAnimationFrame` JavaScript | Main thread | Script plus whatever the script writes |

CSS transitions and WAAPI animations of `transform` and `opacity` keep running smoothly even while the main thread is busy. JavaScript-driven animation (a `requestAnimationFrame` loop, a library's per-frame `onUpdate`) stops the moment the main thread blocks.

## Recording a useful trace

1. Chrome DevTools → Performance. Set CPU to 4× slowdown. Turn on Screenshots.
2. Start recording, perform only the interaction, stop within 3 seconds of it ending.
3. Turn on Rendering → Paint flashing and Layer borders in a second pass to see what repaints and what has its own layer.
4. Profile production builds. Development builds of React and Vue add checks that triple script time.

Safari: Web Inspector → Timelines with the Rendering Frames timeline. Firefox: the Firefox Profiler with the Graphics preset.

## Reading the trace

| You see | Meaning | Fix |
|---|---|---|
| Red marks on the Frames track | Frames that missed the budget | Select one; read the main thread work under it |
| Purple **Layout** blocks every frame | A layout property is animating, or script writes layout | Move the animation to `transform`; FLIP for size changes |
| **Layout** with a red corner and "Forced reflow" | Script read a layout value (`offsetHeight`, `getBoundingClientRect`) after writing styles in the same frame | Read everything first, then write; cache measurements before the animation |
| Purple **Recalculate Style** with thousands of elements | A class toggled high in the tree restyles everything below | Toggle the class on the smallest subtree; avoid `:has()` on huge trees in hot paths |
| Green **Paint** over large areas | Shadows, gradients or blur repainting each frame | Animate the opacity of a pre-painted layer; shrink the painted area |
| Yellow **Function Call** wide blocks | Script per frame (framework renders, handlers) | Motion values or refs instead of state; throttle work to `requestAnimationFrame` |
| Many short tasks between frames | Event handlers firing per pointer move | Coalesce: store the latest pointer value, apply it once per frame |
| **Decode Image** inside an animation | A large image decoded on first show | `await img.decode()` before starting; correct `sizes` so smaller files load |
| GPU track saturated, main thread idle | Too many or too large layers, or heavy filters | Fewer promoted layers; avoid full-screen `backdrop-filter` |

## Long animation frames

Frames longer than 50 ms are reported by the Long Animation Frames API with the scripts that ran inside them. The recorder prints the top ones; in the field you can collect them:

```js
new PerformanceObserver((list) => {
  for (const f of list.getEntries()) {
    if (f.duration < 100) continue;
    const s = f.scripts.sort((a, b) => b.duration - a.duration)[0];
    navigator.sendBeacon('/perf', JSON.stringify({ duration: f.duration, blocking: f.blockingDuration, script: s?.sourceURL, fn: s?.sourceFunctionName, invoker: s?.invoker }));
  }
}).observe({ type: 'long-animation-frame', buffered: true });
```

## Layers

- An element gets its own compositor layer when it animates `transform` or `opacity`, has `will-change: transform`, is a video or canvas, or overlaps another layer (implicit promotion).
- Each layer costs GPU memory roughly `width × height × 4 bytes × devicePixelRatio²`. A full-screen layer on a 3× phone is about 1170 × 2532 × 4 ≈ 11.9 MB.
- Implicit promotion from overlap can create hundreds of layers. Check the Layers panel; isolate animated elements with `isolation: isolate` on their container or give them `position: relative; z-index` in a contained stacking context.

## Framework specifics

| Stack | Hot spot | Fix |
|---|---|---|
| React | `useState` updated in a pointer or scroll handler re-renders every frame | `useRef`, motion values (`useMotionValue`), or CSS variables written directly |
| React | Context provider value changes during drag | Move the dragged value out of context |
| Vue | Reactive objects updated per frame trigger watchers | `shallowRef`, or write styles directly |
| Svelte | `$state` per frame in large components | Tweened or spring stores, or direct style writes |
| `motion` | `onUpdate` with heavy work | Derive with `useTransform`; keep work out of per-frame callbacks |
| GSAP | Animating `top` / `left` / `width` | Animate `x`, `y`, `scale` |
| Lists | Hundreds of animated rows | Animate the container; virtualize long lists |

## Proof

Always record the same interaction before and after with the same CPU slowdown, then compare:

```bash
node "$VUI/ui-motion-perf/scripts/frames.mjs" --url http://localhost:3000 --route /board --steps drag.json --label before
# fix
node "$VUI/ui-motion-perf/scripts/frames.mjs" --url http://localhost:3000 --route /board --steps drag.json --label after --compare .verified-ui/frames/before.json
```

```
Frames · / @375px · 4× CPU · 2 steps
  1 long frame (over 25 ms) of 115 · 1 dropped · worst 33 ms · p95 16.7 ms
  main thread: layout 0 ms · style 4 ms · script 14 ms · biggest: script 14 ms
  compare: long frames 14 → 1 · dropped 43 → 1 · worst 100 → 33 ms · layout 714 → 0 ms
```

That output is real: the repo's test fixture first animated a panel's `height` and read layout after each write (14 long frames, layout 714 ms). After the fix the panel opens with `transform: scaleY()` and nothing reads layout during the motion.
