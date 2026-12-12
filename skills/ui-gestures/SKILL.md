---
name: ui-gestures
description: Build drag, swipe, pinch and pull gestures that track the finger 1:1, respect velocity, rubber-band at edges and never fight scrolling. Use when the user mentions drag, swipe, gestures, swipe to delete, swipe to dismiss, pull to refresh, pinch, carousels that feel wrong, or the drawer jumps when released.
---

# ui-gestures

A gesture is a conversation with the finger. The UI follows exactly, then finishes the thought with physics.

Read `ui-motion/references/motion-contract.md` sections 4 and 6.

## Rules

| Rule | Spec |
|---|---|
| Tracking | Element moves 1:1 with the pointer, no easing, no lag. Update `transform` on `pointermove`, batch with `requestAnimationFrame`. |
| Capture | `setPointerCapture` on `pointerdown` so the gesture continues outside the element. |
| Direction lock | Decide axis after 8 px of movement. If vertical wins on a horizontal swipe, release to native scroll. |
| Scroll safety | `touch-action: pan-y` on horizontal swipers, `pan-x` on vertical ones, `none` only on canvases. |
| Rubber band | Past a limit, apply `limit + (overshoot * 0.55) / (1 + overshoot / 300)`, then spring back. |
| Release | Compute velocity from the last 80 ms of samples. Commit if distance > 40 percent of the threshold OR velocity > 500 px/s in the commit direction. |
| Finish | Spring from the release position with the release velocity (default or soft spring). |
| Cancel | `pointercancel` and Escape return to the start with the snappy spring. |

## Patterns

**Swipe to dismiss (toast, card, notification)**
Threshold 30 percent of width or 500 px/s. Opacity follows distance: `1 - |x| / width`. On commit, fly out with release velocity and remove after the spring settles.

**Swipe actions (list rows)**
Reveal actions behind the row up to 80 px per action. Full swipe past 60 percent triggers the primary action. Snap open or closed on release. Only one row open at a time.

**Carousel**
Use native scroll with `scroll-snap-type: x mandatory` first. Custom drag only if native cannot do the job. Add previous and next buttons and arrow-key support either way.

**Pull to refresh**
Activate after 64 px pull with resistance (rubber band). Spinner rotates with pull distance, then spins on release until data arrives.

**Pinch and zoom (images, canvas)**
Track two pointers, scale around the midpoint, clamp 1 to 4×, double tap toggles 1× and 2×.

## Accessibility

Every gesture has a non-gesture alternative: a button, a menu item or a keyboard shortcut. Swipe actions are also in a row menu. Dismissable toasts have a close button.

## Implementation

Use the project's motion library `drag` support when present (`drag="x"`, `dragConstraints`, `dragElastic: 0.2`, `onDragEnd` with `info.velocity`). Otherwise use Pointer Events directly. Never use touch events and mouse events separately.

## Done when

1. Each gesture passes: slow drag and release, fast flick, drag past limit, cancel mid-drag, vertical scroll attempt on a horizontal swiper.
2. Every gesture has a button or keyboard alternative.
3. /ui-verify PASS on affected routes.
