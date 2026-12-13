# Motion contract

Every Verified UI motion skill follows this contract. The verify engine enforces the measurable parts.

## 1. Source order

1. A Kinetiq component that does the job (`https://www.kinetiqui.com/r/registry.json`). Install with `npx shadcn@latest add @kinetiq/<slug>`.
2. The project's motion library (`motion`, `framer-motion`, `react-native-reanimated`) using design.md tokens.
3. CSS transitions or the Web Animations API for simple state changes.

Never mix two motion libraries in one component.

## 2. Durations by distance and size

| Element | Enter | Exit | Notes |
|---|---|---|---|
| Press and hover feedback | 100 to 160 ms | same | Instant on keyboard activation |
| Small UI (tooltip, toggle, checkbox, badge) | 120 to 180 ms | 100 to 140 ms | |
| Medium UI (popover, menu, toast, card) | 180 to 260 ms | 140 to 200 ms | |
| Large UI (dialog, sheet, drawer, page) | 240 to 400 ms | 180 to 280 ms | Springs may settle later, see section 4 |
| Stagger step | 20 to 40 ms per item | none on exit | Cap at 6 items, the rest arrive together |

Exits are always faster than entries. Anything over 400 ms needs a reason written in the code comment.

## 3. Easing

| Use | Curve |
|---|---|
| Entering, appearing | ease-out: `cubic-bezier(0.22, 1, 0.36, 1)` |
| Moving on screen, resizing | ease-in-out: `cubic-bezier(0.65, 0, 0.35, 1)` |
| Leaving | ease-in for under 150 ms, otherwise ease-out |
| Progress, spinners, marquee | linear |

Use design.md `motion.easing` when present. Never `ease` or `ease-in` on entering elements.

## 4. Springs

Use springs for anything the user can drag, throw or interrupt, and for layout changes.

| Feel | stiffness | damping | mass | Use |
|---|---|---|---|---|
| Snappy | 500 | 40 | 1 | Toggles, tabs, small layout shifts |
| Default | 380 | 34 | 1 | Cards, popovers, list reorder |
| Soft | 260 | 30 | 1 | Sheets, dialogs, page-level moves |
| Bouncy | 420 | 22 | 1 | Playful confirmation only, max once per screen |

When Kinetiq is installed, read its five shared springs (flick, snap, glide, drift, recoil) in the installed source and use those instead of the table, matching by settle time.

Springs settle; durations do not apply to them. Keep settle time under 600 ms for UI and under 800 ms for page-level moves.

## 5. What may animate

- Yes: `transform` (translate, scale, rotate), `opacity`, `filter` on small elements, `clip-path`, colors on hover.
- No: `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `font-size`, `border-width`.
- Size changes: FLIP (measure, invert with transform, play) or the motion library's `layout` prop.
- Height reveals: `grid-template-rows: 0fr → 1fr` with `overflow: hidden` on the child.
- Never `transition: all`.

## 6. Interruptibility

- A second trigger mid-animation reverses from the current value. It never jumps to the start.
- Use springs or WAAPI `animation.reverse()` and read current computed transform before starting a new one.
- Drags follow the pointer 1:1 with no easing. On release, project where the throw would land, `x + v × 0.2` with v in px/s (about 200 ms of travel), snap to the nearest valid point, and hand the release velocity to the spring.

## 7. Origin and direction

- Popovers, menus and dialogs scale from their trigger (`transform-origin` at the trigger side), from 0.96, never from 0.
- Sheets move from the edge they live on. Toasts enter from the edge they stack at.
- Forward navigation moves content left, back moves it right. Up the hierarchy fades, down the hierarchy slides.

## 8. Reduced motion

Under `prefers-reduced-motion: reduce`:
- Replace movement with an opacity fade of 150 ms or less.
- Stop loops, parallax, auto-playing carousels and scroll-linked transforms.
- Keep state changes visible: a toggle still changes color, a sheet still appears.

## 9. Frequency rule

The more often a user sees an animation, the shorter and subtler it is. Something seen 100 times a day: under 150 ms or no animation. Something seen once (onboarding success): can take 400 ms and carry personality.

## 10. Verify

Every motion skill ends with /ui-verify on the affected routes. Motion checks must pass. In the visual judge, check that motion did not add a second focal point.
