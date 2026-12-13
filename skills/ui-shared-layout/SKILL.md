---
name: ui-shared-layout
description: Animate elements that change size, position or container, including card-to-detail morphs, expanding cards, tab indicators and reflowing grids, using FLIP or shared layout. Use when the user asks for shared element transitions, morphing, expand animations, magic move, layout animation, hero transitions, or says content jumps when it resizes.
---

# ui-shared-layout

When an element changes place or size, the eye should follow one continuous object, not a jump cut. Generated layout animation fails by transitioning `width` and `height` (janky, and text reflows every frame), letting text stretch under scale, distorting rounded corners, and morphing several elements at once.

Read `ui-motion/references/motion-contract.md` sections 4 and 5.

## Gather first

1. Read `design.md` → motion springs. Missing → run /ui-profile.
2. The motion library: `motion` (`layout`, `layoutId`), the View Transitions API, or none (FLIP by hand).
3. **The moment:** which element moves, from where to where, and what else on screen changes at the same time.

## 1. Use cases

| Case | Technique |
|---|---|
| Card expands into a detail view | A shared element: the same `layoutId` (motion) or `view-transition-name` on both |
| Tab or segment indicator | One indicator element with `layoutId`, or FLIP on one absolutely positioned bar |
| Accordion and disclosure | `grid-template-rows: 0fr → 1fr`; content fades in 60 ms after |
| Grid reflows on filter | FLIP every item that stays; enter and exit for the rest (/ui-list-motion) |
| Moving between containers (kanban) | A shared `layoutId` across containers |
| Thumbnail to lightbox | A shared element on the image only; the background fades |

## 2. FLIP without a library

First, Last, Invert, Play: measure before, change the layout, measure after, then animate a transform from the old box to the new one.

```js
function flip(el, mutate, timing = { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }) {
  const first = el.getBoundingClientRect();
  mutate();                                            // layout changes instantly
  const last = el.getBoundingClientRect();
  const dx = first.left - last.left, dy = first.top - last.top;
  const sx = first.width / last.width, sy = first.height / last.height;
  return el.animate(
    [{ transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
     { transformOrigin: 'top left', transform: 'none' }],
    timing,
  );
}
```

With `motion`:

```tsx
<motion.div layoutId={`card-${id}`} transition={springs.default} className="card">
  <motion.h3 layout="position">{title}</motion.h3>      {/* moves, never stretches */}
</motion.div>
```

Tab indicator:

```tsx
{tabs.map((t) => (
  <button key={t.id} role="tab" aria-selected={t.id === active} onClick={() => setActive(t.id)} className="tab">
    {t.label}
    {t.id === active && <motion.span layoutId="tab-indicator" className="tab-indicator" transition={springs.snappy} />}
  </button>
))}
```

Cross-page with View Transitions:

```css
.card-media { view-transition-name: var(--vt-name); }      /* set per card, unique on the page */
::view-transition-group(*) { animation-duration: 260ms; animation-timing-function: var(--ease-out); }
```

## 3. Rules

1. Only transform animates. Width and height change instantly, then are inverted with scale.
2. Children that must not distort (text, avatars, icons) get the inverse scale, `layout="position"`, or a crossfade.
3. Border radius distorts under scale: use the library's layout correction (motion corrects `borderRadius` set in `style`), or keep the radius on an inner element.
4. One shared element per transition. Several moving at once compete for the eye.
5. Duration from the contract: medium elements 220 to 300 ms or the default spring; full detail views use the soft spring.
6. Interruptible: reversing mid-morph returns from the current position.
7. The destination is usable at once; never block input during the morph.
8. `view-transition-name` values are unique on the page at the moment of capture.

## 4. Height reveals

```css
.disclosure { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 220ms var(--ease-out); }
.disclosure[data-open='true'] { grid-template-rows: 1fr; }
.disclosure > .inner { overflow: hidden; }
```

## 5. Reduced motion

A crossfade of 150 ms or less between the two states; no movement or scale.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `transition: width, height` | Text reflows every frame; layout work, jank | FLIP or `layout` |
| Text stretched mid-morph | Looks broken | `layout="position"` or counter-scale |
| Corners squash | Radius scales with the box | Layout correction or inner radius |
| Three elements morphing | No single object to follow | One shared element, others fade |
| Index-based `layoutId` | The wrong item morphs after a reorder | Stable ids |
| Input blocked until the morph ends | Feels slow | Usable immediately |

## Must pass before done

1. Each case shows one continuous object with no distorted text or corners.
2. Rapid toggling never jumps.
3. /ui-verify passes, and /ui-layout-shift stays under 0.1 on the affected routes.

## Hand off

- /ui-list-motion for collections, /ui-page-transitions for route changes.
- /ui-springs for the spring set, /ui-motion-perf if morphs drop frames.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
