---
name: ui-choreography
description: Orchestrate several elements animating together, setting order, stagger, overlap and hierarchy so a screen enters and changes as one composed sequence. Use when the user asks for choreography, staggered animations, sequencing, orchestrated entrance, animate the whole page together, or says several animations feel chaotic or compete.
---

# ui-choreography

When many things move, decide what leads, what follows, and what stays still.

Read `ui-motion/references/motion-contract.md` sections 2 and 9.

## Step 1: write the score

Before coding, list every element that moves in the sequence with: order, start offset, duration, property, purpose. Example for a dashboard opening:

| Order | Element | Start | Duration | Motion | Purpose |
|---|---|---|---|---|---|
| 1 | Page shell, nav | 0 | 0 | none | Stable anchor |
| 2 | Page title | 0 | 200 ms | fade | Orientation |
| 3 | KPI cards (4) | 60 ms | 240 ms | fade + 8 px rise, 30 ms stagger | Primary content |
| 4 | Chart | 160 ms | 300 ms | fade, then line draws 500 ms | Secondary |
| 5 | Table | 240 ms | 200 ms | fade | Tertiary |

If the score has more than 5 rows, cut motion from the lowest-value rows.

## Rules

1. One leader. The most important element moves first and most. Everything else is quieter (less distance, shorter, or fade only).
2. Total sequence under 600 ms from first motion to last settle. The user can interact with any element as soon as it is visible.
3. Overlap, never chain: each step starts before the previous one ends (start offsets 40 to 100 ms apart).
4. Stagger 20 to 40 ms per item, max 6 items; items 7 and beyond arrive with item 6.
5. Same direction for related elements. Mixed directions read as chaos.
6. Exits are not choreographed: things leave together, fast.
7. Repeat visits: skip the entrance sequence after the first view in a session (store a flag in sessionStorage).
8. Persistent chrome never takes part.

## Implementation

- Motion library: parent `variants` with `staggerChildren` and `delayChildren`; children use the same variant names.
- CSS: `--i` custom property per item, `animation-delay: calc(var(--i) * 30ms + var(--base))`.
- WAAPI: build the timeline array from the score and start all animations in one frame.

## Reduced motion

The whole sequence becomes one 150 ms fade of the content area.

## Done when

1. The score is written in a code comment above the sequence.
2. Recording at 0.25× playback shows one leader and no element competing with it.
3. /ui-verify PASS; motion durations within range.
