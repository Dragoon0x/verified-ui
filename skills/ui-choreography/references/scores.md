# Scores for common moments

Each score below is a tested starting point: order, offsets, durations and motion for one moment, with the code that plays it. Adjust offsets to the screen's hierarchy, then check the total against the 600 ms ceiling.

## Timing math

- **Last settle** = the largest `start + duration` in the score (for springs, start + measured settle time).
- **Stagger span** = `step × (min(count, 6) − 1)`. Six cards at 30 ms: 150 ms.
- **Overlap** between two steps = `previous.start + previous.duration − next.start`. Positive means they overlap; aim for 40 to 70 percent of the previous duration.
- If last settle exceeds 600 ms, cut in this order: shorten the lowest-value step, reduce the stagger step to 20 ms, drop the lowest-value step's movement (keep a fade), remove the step.

## 1. Dashboard first load

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 0 | Sidebar, header | none | none | Still |
| 1 | Page title and range control | 0 | 200 ms | Fade |
| 2 | KPI tiles (4) | 60 ms | 240 ms | Fade + 8 px rise, 30 ms stagger |
| 3 | Main chart | 160 ms | 280 ms | Fade; the line draws 400 ms from 160 ms |
| 4 | Table | 240 ms | 200 ms | Fade |

Last settle: 160 + 400 = 560 ms. The leader is the KPI row: it moves the most.

```css
@media (prefers-reduced-motion: no-preference) {
  .dash .title, .dash .range { animation: fade 200ms var(--ease-out) both; }
  .dash .kpi { animation: rise 240ms var(--ease-out) both; animation-delay: calc(60ms + min(var(--i), 5) * 30ms); }
  .dash .chart { animation: fade 280ms var(--ease-out) 160ms both; }
  .dash .chart path.line { stroke-dasharray: var(--len); animation: draw 400ms var(--ease-out) 160ms both; }
  .dash .table { animation: fade 200ms var(--ease-out) 240ms both; }
}
@keyframes fade { from { opacity: 0; } }
@keyframes rise { from { opacity: 0; transform: translateY(8px); } }
@keyframes draw { from { stroke-dashoffset: var(--len); } to { stroke-dashoffset: 0; } }
```

Set `--len` from `path.getTotalLength()` once after mount. Skip the whole score on repeat visits in the session.

## 2. Filter applied to a card grid

The cards that stay are the leader: people track them. Leavers get out of the way first.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Leaving cards | 0 | 120 ms | Fade + scale 0.98, out of the flow at once |
| 2 | Staying cards | 0 | default spring (~300 ms) | FLIP to new positions |
| 3 | Arriving cards | 80 ms | 200 ms | Fade + scale 0.98 → 1, 20 ms stagger, cap 6 |
| 4 | Result count | 0 | none | Text updates; polite live region |

Last settle: about 80 + 100 + 200 = 380 ms.

```tsx
<motion.ul layout className="grid">
  <AnimatePresence initial={false} mode="popLayout">
    {cards.map((c, i) => (
      <motion.li key={c.id} layout transition={springs.default}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1, transition: { delay: 0.08 + Math.min(i, 5) * 0.02, duration: 0.2 } }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }} />
    ))}
  </AnimatePresence>
</motion.ul>
```

## 3. Dialog with a form

The panel leads; its contents follow so the eye lands on the first field.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Backdrop | 0 | 200 ms | Fade to 0.4 |
| 2 | Panel | 0 | 220 ms | Scale 0.96 → 1 + fade + 8 px rise, from the trigger side |
| 3 | Fields | none | none | Arrive with the panel; no stagger inside forms |
| 4 | Focus ring on the first field | 220 ms | 120 ms | Fade in after the panel settles |

Exit: everything together in 160 ms. Never stagger form fields: people start typing before a stagger would finish.

## 4. Onboarding step change

Direction carries meaning: next moves left, back moves right.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Old step content | 0 | 140 ms | Fade + 16 px toward the exit side |
| 2 | Progress bar | 0 | 240 ms | `scaleX` to the new value |
| 3 | New step title | 80 ms | 220 ms | Fade + 16 px from the entry side |
| 4 | New step fields | 120 ms | 200 ms | Fade |
| 5 | Focus | 300 ms | none | Moves to the new title |

Last settle: 320 ms.

```ts
const dir = next > current ? 1 : -1;
oldEl.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${-16 * dir}px)` }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
titleEl.animate([{ opacity: 0, transform: `translateX(${16 * dir}px)` }, { opacity: 1, transform: 'none' }], { delay: 80, duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
fieldsEl.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 120, duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
setTimeout(() => titleEl.focus(), 300);
```

## 5. Success after payment

A once-a-session moment: it may carry a little more personality, still under 600 ms.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Button | 0 | 160 ms | Spinner crossfades to a check |
| 2 | Check mark | 60 ms | 320 ms | Path draws; the bouncy spring on scale 0.9 → 1, once |
| 3 | Heading "Payment sent" | 160 ms | 240 ms | Fade + 8 px rise |
| 4 | Receipt summary | 240 ms | 240 ms | Fade |
| 5 | Next action | 320 ms | 200 ms | Fade |

Last settle: 520 ms. The check is the leader; nothing else bounces.

## 6. Card expands to detail

One shared element; everything else is secondary.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Card image and title | 0 | soft spring (~380 ms) | Shared layout from card to header |
| 2 | Other cards | 0 | 160 ms | Fade to 0 |
| 3 | Detail body | 140 ms | 220 ms | Fade + 8 px rise |
| 4 | Close button | 200 ms | 160 ms | Fade |

Reverse on close: the body fades in 120 ms while the shared element returns; other cards fade back from 100 ms.

```tsx
<motion.img layoutId={`img-${id}`} transition={springs.soft} />
<motion.h2 layoutId={`title-${id}`} layout="position" transition={springs.soft} />
<motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.14, duration: 0.22 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }} />
```

## 7. Search results arriving

Results replace results; nothing should flash empty between them.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 0 | Search field, filters | none | none | Still; the field never loses focus |
| 1 | Progress line under the field | 0 | until results | Indeterminate bar, appears after 300 ms only |
| 2 | Old results | 0 | 120 ms | Fade to 0.5 while the new ones load (never removed early) |
| 3 | New results | arrival | 160 ms | Crossfade in place; first 6 rows stagger 20 ms |
| 4 | Count | arrival | none | Text swap, announced politely |

Last settle after arrival: 100 + 160 = 260 ms. Typing again mid-crossfade cancels the arrival and keeps the latest results.

## 8. First item created from an empty state

The empty state hands over to the content it promised.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Empty state | 0 | 140 ms | Fade + scale 0.98 |
| 2 | List container | 60 ms | 200 ms | Fade in at its final height (reserved, no shift) |
| 3 | New item | 120 ms | 240 ms | Fade + 8 px rise; highlight holds 800 ms, fades 400 ms |
| 4 | Toolbar (search, filters) | 200 ms | 160 ms | Fade; it was hidden while empty |

Last settle of motion: 120 + 240 = 360 ms (the highlight fade is a delayed color change, not movement).

## 9. Toast with Undo after a delete

Two places change at once: the row leaves, the toast arrives. The row leads because people are looking at it.

| Order | Element | Start | Duration | Motion |
|---|---|---|---|---|
| 1 | Deleted row | 0 | 140 ms | Fade + scale 0.98, then collapses 180 ms |
| 2 | Rows below | 140 ms | default spring | FLIP up into the gap |
| 3 | Toast | 100 ms | default spring | 16 px rise + fade from the bottom edge |

Undo reverses it: the toast leaves (160 ms) while the row returns to its slot with the same motion reversed, neighbors FLIP down.

## Diagnosing a chaotic sequence

Record the screen, play it at 0.25×, and answer these in order. The first "no" is the fix.

| Question | If no |
|---|---|
| Can you name the one element that leads? | Pick it; reduce everything else to fades |
| Does the leader start first or together with the first step? | Move other steps later by 40 to 100 ms |
| Do related elements move the same direction? | Align them |
| Is every distance 16 px or less (except the leader)? | Cut distances |
| Does each step start before the previous ends? | Overlap them |
| Is the last settle under 600 ms? | Shorten, cut the stagger step, drop low-value steps |
| Does anything persistent move? | Freeze it |
| Can people act before the sequence ends? | Remove any input blocking |
| Does a repeat visit skip the entrance? | Add the session flag |

## Interruption

- A new trigger mid-sequence cancels the pending steps that have not started and lets running steps reverse from their current values.
- With CSS delays, toggle a class that removes the animation; with WAAPI, keep the `Animation` objects and call `cancel()` on the ones still inside their delay (local time below the delay).
- With `motion`, re-rendering with new `animate` targets interrupts automatically; avoid `await`-chained sequences that cannot be cancelled.

```ts
const running: Animation[] = [];
function interrupt() {
  for (const a of running.splice(0)) {
    const t = a.effect!.getComputedTiming();
    if ((t.localTime as number ?? 0) < (t.delay ?? 0)) a.cancel();   // not started yet: drop it
    else a.reverse();                                                  // running: turn around from here
  }
}
```

## What stays still

Every score names what does not move: persistent chrome, the element under the pointer, text being read, and anything already on screen that did not change. Write it in the comment above the score; most choreography problems are things moving that had no reason to.

## A small timeline helper

When a score has more than three steps, drive it from data instead of scattered delays, so the comment and the code cannot drift apart:

```ts
type Step = { sel: string; at: number; ms: number; from: Keyframe; stagger?: number; cap?: number };

export function playScore(root: HTMLElement, score: Step[], easing = 'cubic-bezier(0.22, 1, 0.36, 1)') {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return [root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'linear' })];
  }
  const anims: Animation[] = [];
  for (const s of score) {
    root.querySelectorAll<HTMLElement>(s.sel).forEach((el, i) => {
      const k = Math.min(i, (s.cap ?? 6) - 1);
      anims.push(el.animate([s.from, { opacity: 1, transform: 'none' }], { delay: s.at + k * (s.stagger ?? 0), duration: s.ms, easing, fill: 'backwards' }));
    });
  }
  return anims;
}

export const lastSettle = (score: Step[]) =>
  Math.max(...score.map((s) => s.at + s.ms + ((s.cap ?? 6) - 1) * (s.stagger ?? 0)));

// Dashboard score from section 1
const dashboard: Step[] = [
  { sel: '.title, .range', at: 0, ms: 200, from: { opacity: 0 } },
  { sel: '.kpi', at: 60, ms: 240, from: { opacity: 0, transform: 'translateY(8px)' }, stagger: 30 },
  { sel: '.chart', at: 160, ms: 280, from: { opacity: 0 } },
  { sel: '.table', at: 240, ms: 200, from: { opacity: 0 } },
];
console.assert(lastSettle(dashboard) <= 600, 'score over 600 ms');
```

`lastSettle` assumes the full stagger cap; it is an upper bound, which is what the 600 ms rule needs. The returned animations are what the interruption code above cancels or reverses.

## With the motion library

`useAnimate` plays a score imperatively and returns controls you can stop:

```tsx
const [scope, animate] = useAnimate();
useEffect(() => {
  if (seen) return;
  const controls = [
    animate('.title', { opacity: [0, 1] }, { duration: 0.2 }),
    animate('.kpi', { opacity: [0, 1], y: [8, 0] }, { duration: 0.24, delay: stagger(0.03, { startDelay: 0.06 }) }),
    animate('.chart', { opacity: [0, 1] }, { duration: 0.28, delay: 0.16 }),
    animate('.table', { opacity: [0, 1] }, { duration: 0.2, delay: 0.24 }),
  ];
  return () => controls.forEach((c) => c.stop());
}, []);
return <section ref={scope}>…</section>;
```

`stagger` here has no cap; for more than six items, select the first six for the staggered call and animate the rest together with the sixth item's delay.

## Choosing together, overlap or sequence

| Relationship | Use when | Example |
|---|---|---|
| Together (same start) | Elements are one unit to the reader | A dialog's panel and its contents |
| Overlap (staggered starts) | Elements are siblings of equal kind, read in order | KPI tiles, cards, list rows |
| Sequence (next starts after the previous ends) | The second motion depends on seeing the first finish | A check mark that draws, then the heading that names the result |

Sequence is the rare one: it always costs the most time. If the second element makes sense without watching the first finish, overlap instead.

## Choreographing a view transition

With the View Transitions API, each named element gets its own group, so the score applies to page changes too. Name the leader and the few followers; everything else crossfades as the root.

```css
.detail-media { view-transition-name: media; }        /* leader: the shared image */
.detail-title { view-transition-name: title; }
.detail-body  { view-transition-name: body; }

::view-transition-group(media) { animation-duration: 320ms; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
::view-transition-group(title) { animation-duration: 280ms; animation-delay: 40ms; }
::view-transition-new(body)    { animation: vt-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) 140ms both; }
::view-transition-old(body)    { animation: vt-fade 120ms ease-in both; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 160ms; }
@keyframes vt-rise { from { opacity: 0; transform: translateY(8px); } }
@keyframes vt-fade { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```

Last settle: body at 140 + 220 = 360 ms; media at 320 ms. The root crossfade finishes first so the page behind never competes with the leader. Names must be unique on the page at capture time; set them only on the clicked card, not on every card in a list.
