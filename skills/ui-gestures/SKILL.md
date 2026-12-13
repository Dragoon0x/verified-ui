---
name: ui-gestures
description: Build drag, swipe, pinch and pull gestures that track the finger 1:1, respect velocity, rubber-band at edges and never fight scrolling. Use when the user mentions drag, swipe, gestures, swipe to delete, swipe to dismiss, pull to refresh, pinch, carousels that feel wrong, or the drawer jumps when released.
---

# ui-gestures

A gesture is a conversation with the finger. The UI follows exactly while the finger is down, then finishes the thought with physics when it lifts. Generated gestures fail by easing the drag (the element lags behind the finger), deciding the outcome on distance alone (a fast flick snaps back), blocking vertical scroll on horizontal swipers, and offering no button alternative.

Read `ui-motion/references/motion-contract.md` sections 4 and 6.

## Gather first

1. Read `design.md` → `motion.springs`. Missing → run /ui-profile.
2. The motion library: `motion` (`drag`), `@use-gesture/react`, `react-native-gesture-handler` (see /ui-expo-motion), or none (Pointer Events).
3. **Each gesture's contract:** axis, commit threshold, what happens on commit and cancel, and the button or key that does the same thing.

## 1. Rules

| Rule | Spec |
|---|---|
| Tracking | The element moves 1:1 with the pointer: no easing, no lag. Write `transform` on `pointermove`, batched with `requestAnimationFrame` |
| Capture | `setPointerCapture` on `pointerdown` so the gesture continues outside the element |
| Direction lock | Decide the axis after 8 px of movement. If vertical wins on a horizontal swiper, release to native scroll |
| Scroll safety | `touch-action: pan-y` on horizontal swipers, `pan-x` on vertical ones, `none` only on canvases |
| Rubber band | Past a limit, resistance grows: `limit + (1 − 1 / (over × 0.55 / d + 1)) × d`, where d is the element's size on that axis; spring back on release |
| Release | Velocity from the last 80 ms of samples. Commit if distance passes the threshold OR velocity exceeds 500 px/s toward the commit side |
| Finish | A spring from the release position, carrying the release velocity (default or soft) |
| Cancel | `pointercancel` and Escape return to the start with the snappy spring |

## 2. Pointer Events core

```ts
function useDragX(el: HTMLElement, { onRelease }: { onRelease: (x: number, v: number) => void }) {
  let startX = 0, x = 0, raf = 0;
  const samples: { t: number; x: number }[] = [];
  el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId); startX = e.clientX - x; samples.length = 0;
  });
  el.addEventListener('pointermove', (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    x = e.clientX - startX;
    samples.push({ t: e.timeStamp, x }); while (samples.length && e.timeStamp - samples[0].t > 80) samples.shift();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => (el.style.transform = `translateX(${x}px)`));
  });
  el.addEventListener('pointerup', () => {
    const a = samples[0], b = samples[samples.length - 1];
    const v = a && b && b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;   // px/s
    onRelease(x, v);
  });
}
```

With the `motion` library:

```tsx
<motion.li drag="x" dragDirectionLock dragConstraints={{ left: -160, right: 0 }} dragElastic={0.2}
  onDragEnd={(_, info) => (info.offset.x < -96 || info.velocity.x < -500 ? openActions() : close())} />
```

## 3. Patterns

| Pattern | Spec |
|---|---|
| Swipe to dismiss (toast, card) | Threshold 30 percent of the width or 500 px/s. Opacity follows distance: `1 − abs(x) / width`. On commit, fly out with the release velocity and remove after it settles |
| Swipe actions (list rows) | Reveal actions behind the row, 80 px per action. A full swipe past 60 percent runs the primary action. Snap open or closed. One row open at a time |
| Carousel | Native scroll with `scroll-snap-type: x mandatory` first. Custom drag only when native cannot do the job. Previous and next buttons and arrow keys either way |
| Pull to refresh | Activates after a 64 px pull with rubber-band resistance. The indicator rotates with distance, then spins until data arrives |
| Pinch and zoom | Track two pointers, scale around their midpoint, clamp between 1× and 4×; double tap toggles 1× and 2× |
| Sheet drag | See /ui-sheets: snap points, velocity, close below the lowest point |

## 4. Accessibility

Every gesture has a non-gesture path: a button, a menu item or a key.

| Gesture | Alternative |
|---|---|
| Swipe to delete | Delete in the row's menu |
| Swipe to dismiss | A visible close button, Escape |
| Carousel swipe | Previous and next buttons, arrow keys |
| Pull to refresh | A Refresh button or automatic refresh |
| Pinch zoom | Zoom buttons and `+` / `-` keys |
| Drag to reorder | Move up and Move down actions, announced |

## 5. Test matrix

Run every gesture through all five:

1. Slow drag and release before the threshold: returns.
2. Fast flick under the distance threshold: commits.
3. Drag past the limit: resists, then springs back.
4. Cancel mid-drag (Escape, or a second finger, or `pointercancel`): returns to start.
5. Vertical scroll attempt on a horizontal swiper: the page scrolls.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Easing during the drag | The element lags behind the finger | Write the position directly |
| Distance-only commit | Fast flicks snap back | Distance or velocity |
| `touch-action: none` on a list | The page cannot scroll | `pan-y` |
| Separate mouse and touch handlers | Double fires, missed pens | Pointer Events |
| No capture | The drag stops when the finger leaves the element | `setPointerCapture` |
| Gesture as the only path | Keyboard and switch users are stuck | A button or key |

## Must pass before done

1. Every gesture passes the 5-case test matrix.
2. Every gesture has a button or keyboard alternative.
3. /ui-verify passes on affected routes; reduced motion replaces fly-outs with fades.

## Hand off

- /ui-springs for the release springs, /ui-sheets for draggable sheets.
- /ui-list-motion for rows removed after a swipe.
- /ui-motion-perf if drags drop frames.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
