---
name: ui-list-motion
description: Animate items being added, removed, reordered, filtered and sorted in lists, grids and kanban boards so users can track what changed. Use when the user asks to animate a list, add or remove animation, reorder animation, drag to reorder, sortable list, filter animation, or says items jump around when the list changes.
---

# ui-list-motion

When a list changes, the user should see what arrived, what left and where things moved.

Read `ui-motion/references/motion-contract.md`.

## Spec

| Change | Motion |
|---|---|
| Item added (by the user) | Height opens via `grid-template-rows 0fr → 1fr` 200 ms, then content fades and slides 8 px, 160 ms. Brief highlight background on the new row, fades over 1.2 s |
| Item added (from server, realtime) | Same, but no highlight unless it is relevant to the user. Do not shift the row the user is reading: insert above the viewport silently and show a "3 new" pill |
| Item removed | Fade and scale 0.98 over 140 ms, then height collapses 180 ms. Neighbors move with FLIP |
| Reorder by drag | Dragged item lifts: scale 1.02, shadow, 1:1 tracking. Others move out of the way with the snappy spring. Drop settles with the default spring |
| Sort or filter | FLIP the items that stay (default spring), fade out leavers 120 ms, fade in arrivals after 80 ms. Stagger nothing over 6 items |
| Bulk change (over 20 items) | Crossfade the whole list 160 ms. Do not animate items individually |

## Implementation

- React with motion: `AnimatePresence` + `layout` on items with stable keys (database ids, never array index). `mode="popLayout"` so leaving items do not hold space.
- Vanilla: record rects of all items, apply the change, FLIP each staying item (see /ui-shared-layout), animate enter and exit separately.
- Drag to reorder: `@dnd-kit` (React) or the motion library's `Reorder` group. Keyboard reorder is required: Space to lift, arrows to move, Space to drop, with live region announcements.

## Rules

1. Keys must be stable ids. Index keys make every item animate on every change.
2. Never animate `height: auto` directly; use the grid rows technique.
3. Scroll position: keep the item under the user's focus in place when items are inserted above it.
4. Optimistic updates animate immediately; if the server rejects, animate the item back and show an inline error.
5. Do not animate the initial render of the list.

## Reduced motion

Items appear and disappear with a 120 ms fade. Reorders are instant. Highlights still show (color, not motion).

## Done when

1. Add, remove, reorder (pointer and keyboard), sort and filter all match the spec.
2. Rapid adds and removes never leave ghost items or overlapping rows.
3. /ui-verify PASS on the list routes.
