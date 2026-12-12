---
name: ui-shared-layout
description: Animate elements that change size, position or container, including card-to-detail morphs, expanding cards, tab indicators and reflowing grids, using FLIP or shared layout. Use when the user asks for shared element transitions, morphing, expand animations, magic move, layout animation, hero transitions, or says content jumps when it resizes.
---

# ui-shared-layout

When an element changes place or size, the eye should follow one continuous object, not a jump cut.

Read `ui-motion/references/motion-contract.md` sections 4 and 5.

## Use cases

| Case | Technique |
|---|---|
| Card expands to detail view | Shared element: same `layoutId` (motion) or `view-transition-name` on both |
| Tab or segment indicator | Single indicator element with `layoutId`, or FLIP on one absolutely positioned bar |
| Accordion and disclosure | `grid-template-rows: 0fr → 1fr`, content fades in 60 ms after |
| Grid reflows on filter | FLIP every item that stays; enter and exit for the rest (/ui-list-motion) |
| Element moves between containers (kanban) | Shared `layoutId` across containers |
| Image thumbnail to lightbox | Shared element on the image only, background fades |

## FLIP without a library

```js
function flip(el, mutate, spring = { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }) {
  const first = el.getBoundingClientRect();
  mutate();
  const last = el.getBoundingClientRect();
  const dx = first.left - last.left, dy = first.top - last.top;
  const sx = first.width / last.width, sy = first.height / last.height;
  el.animate([
    { transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
    { transformOrigin: 'top left', transform: 'none' }
  ], spring);
}
```

## Rules

1. Only transform animates. Width and height are set instantly, then inverted with scale.
2. Counter-scale children that must not distort (text, avatars): apply the inverse scale or use the library's `layout="position"` on them, or crossfade text.
3. Border radius distorts under scale: animate radius with the library's layout correction, or keep radius on an inner element.
4. One shared element per transition. Several moving at once compete for the eye.
5. Duration from the size table: medium elements 220 to 300 ms or the default spring; full detail views the soft spring.
6. Interruptible: reversing mid-morph returns from the current position.
7. The destination must be fully usable immediately; never block input during the morph.

## Reduced motion

Crossfade 150 ms between the two states, no movement or scale.

## Done when

1. Each case shows one continuous object with no distorted text.
2. Rapid toggling never jumps.
3. /ui-verify PASS with CLS under 0.1 on the affected routes.
