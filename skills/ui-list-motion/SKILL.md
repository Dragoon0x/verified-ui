---
name: ui-list-motion
description: Animate items being added, removed, reordered, filtered and sorted in lists, grids and kanban boards so users can track what changed. Use when the user asks to animate a list, add or remove animation, reorder animation, drag to reorder, sortable list, filter animation, or says items jump around when the list changes.
---

# ui-list-motion

When a list changes, people should see what arrived, what left and where things moved. Generated list motion fails with index keys (every row animates on every change), `height: auto` transitions that do nothing, stagger delays of 100 ms per item on 50 items, and realtime inserts that shove the row someone is reading off screen.

Read `ui-motion/references/motion-contract.md`.

## Gather first

1. Read `design.md` → motion springs. Missing → run /ui-profile.
2. The motion library (`motion` with `AnimatePresence` and `layout`, `@formkit/auto-animate`, none) and drag library (`@dnd-kit`, the motion `Reorder` group).
3. **Where changes come from:** the user (add, remove, drag), filters and sorts, or the server in realtime.
4. Typical list length: under 20, under 200, or more (virtualized).

## 1. Spec

| Change | Motion |
|---|---|
| Added by the user | Height opens with `grid-template-rows: 0fr → 1fr` over 200 ms, then content fades and rises 8 px over 160 ms. The new row's background highlight holds, then fades over 400 ms after an 800 ms delay |
| Added from the server | The same, with no highlight unless it matters to the user. Never shift the row being read: insert above the viewport silently and show a "3 new" pill |
| Removed | Fade and `scale(0.98)` over 140 ms, then the height collapses over 180 ms; neighbors move with FLIP |
| Reordered by drag | The dragged item lifts (`scale(1.02)`, shadow) and tracks 1:1; others make room with the snappy spring; the drop settles with the default spring |
| Sorted or filtered | FLIP the items that stay (default spring); leavers fade over 120 ms; arrivals fade in after 80 ms. Stagger at most 6 items |
| Bulk change (over 20 items) | Crossfade the whole list over 160 ms; no per-item motion |

## 2. Patterns

React with `motion`:

```tsx
<ul className="list">
  <AnimatePresence initial={false} mode="popLayout">
    {items.map((item) => (
      <motion.li key={item.id} layout transition={springs.default}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.14 } }}>
        <Row item={item} />
      </motion.li>
    ))}
  </AnimatePresence>
</ul>
```

- `initial={false}` skips the animation on first render.
- `mode="popLayout"` takes leaving items out of the flow so neighbors move at once.

The new-row highlight in CSS (within the verify duration range):

```css
.row-new { animation: row-flash 400ms var(--ease-out) 800ms both; }
@keyframes row-flash { from { background: var(--color-accent-subtle); } to { background: transparent; } }
```

Realtime inserts without moving the reader:

```ts
function onServerInsert(newItems: Item[]) {
  const firstVisible = list.findIndex(isInViewport);
  if (firstVisible > 0) { setPending((p) => [...newItems, ...p]); return; }   // show the "3 new" pill
  setItems((s) => [...newItems, ...s]);
}
```

Drag to reorder with keyboard support (`@dnd-kit`):

```tsx
<DndContext sensors={useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))}
  onDragEnd={onDragEnd} accessibility={{ announcements }}>
  <SortableContext items={ids} strategy={verticalListSortingStrategy}>{…}</SortableContext>
</DndContext>
```

Keyboard: Space lifts, arrows move, Space drops, Escape cancels; each step is announced ("Invoice 3 moved to position 1 of 8").

## 3. Rules

1. Keys are stable ids. Index keys make every item animate on every change.
2. Never transition `height: auto`; use the grid rows technique or FLIP.
3. Keep the item under the user's focus in place when items are inserted above it.
4. Optimistic updates animate at once; if the server rejects, animate the item back and show an inline error.
5. Do not animate the list's first render.
6. Virtualized lists animate only visible rows, and only for user actions.

## 4. Reduced motion

Items appear and disappear with a fade of 120 ms. Reorders are instant. Highlights still show as a color change.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `key={index}` | Every row animates; state jumps between rows | `key={item.id}` |
| 100 ms stagger on 50 items | The last item arrives after 5 s | 20 to 40 ms, cap at 6 |
| 1.2 s highlight transition | Fails the motion range; lingers | Hold 800 ms, fade 400 ms |
| Realtime insert at the top while reading | The row jumps away | A "new items" pill |
| Exit with no layout follow-up | A gap, then a jump | `popLayout` or FLIP neighbors |
| Pointer-only reorder | Keyboard users cannot sort | Keyboard sensor and announcements |

## Must pass before done

1. Add, remove, reorder (pointer and keyboard), sort and filter all match the spec.
2. Rapid adds and removes never leave ghost items or overlapping rows.
3. /ui-verify passes on the list routes; /ui-layout-shift with a load-more step stays under budget.

## Hand off

- /ui-shared-layout for FLIP details, /ui-gestures for swipe-to-delete rows.
- /ui-tables for table rows, /ui-motion-perf for long lists.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
