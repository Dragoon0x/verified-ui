---
name: ui-choreography
description: Orchestrate several elements animating together, setting order, stagger, overlap and hierarchy so a screen enters and changes as one composed sequence. Use when the user asks for choreography, staggered animations, sequencing, orchestrated entrance, animate the whole page together, or says several animations feel chaotic or compete.
---

# ui-choreography

When many things move, decide what leads, what follows, and what stays still. Generated sequences fail by animating everything with the same delay ladder (item 12 arrives after 1.2 s), chaining steps so each waits for the last, moving elements in different directions at once, and replaying the whole entrance on every visit.

Read `ui-motion/references/motion-contract.md` sections 2 and 9.

## Gather first

1. Read `design.md` → motion tokens and springs. Missing → run /ui-profile.
2. **The screen's hierarchy:** the one thing people should see first, then second and third. Take it from the layout, or from /ui-critique if unclear.
3. **Every element that moves now,** with its current duration and delay.

## 1. Write the score

`references/scores.md` has tested scores with code for nine common moments (dashboard load, filter, dialog, onboarding step, payment success, card to detail, search results, first item from an empty state, delete with undo) and a diagnosis checklist for chaotic sequences, the timing math and interruption handling. Start from the closest one.

Before coding, list every element in the sequence: order, start offset, duration, motion and purpose. A dashboard opening:

| Order | Element | Start | Duration | Motion | Purpose |
|---|---|---|---|---|---|
| 1 | Page shell, nav | 0 | none | none | Stable anchor |
| 2 | Page title | 0 | 200 ms | Fade | Orientation |
| 3 | KPI cards (4) | 60 ms | 240 ms | Fade and 8 px rise, 30 ms stagger | Primary content |
| 4 | Chart | 160 ms | 300 ms | Fade, then the line draws over 400 ms | Secondary |
| 5 | Table | 240 ms | 200 ms | Fade | Tertiary |

Last settle: the line draw ends at 160 + 400 = 560 ms. More than 5 rows → cut motion from the lowest-value rows.

## 2. Rules

1. **One leader.** The most important element moves first and most. Everything else is quieter: less distance, shorter, or fade only.
2. **Under 600 ms** from first motion to last settle. Any element can be used as soon as it is visible.
3. **Overlap, never chain.** Each step starts before the previous one ends; start offsets 40 to 100 ms apart.
4. **Stagger** 20 to 40 ms per item, 6 items at most; items 7 and beyond arrive with item 6.
5. **One direction** for related elements. Mixed directions read as chaos.
6. **Exits are not choreographed.** Things leave together, fast.
7. **Repeat visits** skip the entrance after the first view in a session.
8. **Persistent chrome** never takes part.

## 3. Patterns

`motion` variants:

```tsx
// Score: title 0 / fade 200 · cards 60 / rise 240, stagger 30 · chart 160 / fade 300 · table 240 / fade 200
const page = { hidden: {}, show: { transition: { delayChildren: 0.06, staggerChildren: 0.03 } } };
const card = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } } };

<motion.section variants={page} initial={seen ? false : 'hidden'} animate="show">
  {kpis.slice(0, 6).map((k) => <motion.article key={k.id} variants={card}>…</motion.article>)}
</motion.section>
```

CSS with a capped index:

```css
@media (prefers-reduced-motion: no-preference) {
  .enter > * { animation: rise 240ms var(--ease-out) both; animation-delay: calc(min(var(--i), 5) * 30ms + var(--base, 60ms)); }
}
@keyframes rise { from { opacity: 0; transform: translateY(8px); } }
```

Skip on repeat visits:

```ts
const seen = sessionStorage.getItem('entered:/dashboard') === '1';
useEffect(() => { sessionStorage.setItem('entered:/dashboard', '1'); }, []);
```

WAAPI from the score, started in one frame:

```ts
const score = [['.title', 0, 200], ['.kpi', 60, 240], ['.chart', 160, 300], ['.table', 240, 200]] as const;
requestAnimationFrame(() => score.forEach(([sel, delay, duration]) =>
  document.querySelectorAll(sel).forEach((el, i) =>
    el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { delay: delay + Math.min(i, 5) * 30, duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }))));
```

## 4. Checking the score

- Record the screen and play it at 0.25× speed: the /ui-layout-shift recorder writes a video of each route by default (run it with `--network none --cpu 1` to see the real timing), or use the browser's animation panel. Exactly one element should lead; nothing should compete with it.
- Measure the last settle time in the animation panel. Over 600 ms → shorten or cut.

## 5. Reduced motion

The whole sequence becomes one fade of 150 ms or less on the content area.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `delay: i * 100ms` on 12 items | The last item lands after 1.2 s | 30 ms steps, cap at 6 |
| Steps that wait for each other | Sequences drag past 1 s | Overlap with offsets |
| Every element rises 24 px | No leader; looks like noise | One leader, others fade |
| Cards from left, chart from right | Chaotic | One direction |
| Entrance replays on every visit | Repeat users wait | Session flag |
| Nav animating with the content | The anchor moves | Chrome stays still |

## Must pass before done

1. The score is written in a comment above the sequence.
2. A 0.25× recording shows one leader and nothing competing; the last settle is under 600 ms.
3. /ui-verify passes, with motion durations in range.

## Hand off

- /ui-text-motion for a headline in the sequence, /ui-number-motion for KPIs.
- /ui-page-transitions for movement between routes.
- /ui-motion-audit to review the result across screens.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
