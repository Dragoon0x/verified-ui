---
name: ui-sheets
description: Build bottom sheets, side drawers and panels with snap points, drag to dismiss, correct focus handling and native-feeling motion. Use when the user asks for a bottom sheet, drawer, side panel, slide-over, mobile modal, filters panel, or says the drawer jumps or feels wrong.
---

# ui-sheets

Sheets come from an edge, stay attached to it while open, and go back the way they came. Generated sheets fail by animating `height` or `bottom` (janky and layout-heavy), snapping back on a fast flick because only distance counts, scrolling the page behind them, and losing focus on close.

Read `ui-motion/references/motion-contract.md`. Check the Kinetiq registry for a sheet or drawer component first. In Radix or shadcn projects, `vaul` is the common drawer base; use it when it is already installed.

## Gather first

1. Read `design.md` → `motion.springs`, radius, elevation. Missing → run /ui-profile.
2. **What the sheet holds** and how tall that content is at 375 px: this decides the snap points.
3. The dialog primitive in use (Radix Dialog, vaul, Headless UI, React Aria), for focus and dismissal.

## 1. Choose the container

| Situation | Container |
|---|---|
| Phone, short task (filters, share, actions) | Bottom sheet |
| Phone, long form or content | Full-height sheet with a header, title and close button |
| Desktop, edit a record without losing the list | Right drawer, 400 to 560 px |
| Desktop, navigation | Left drawer only below 1024 px; a persistent sidebar above |

## 2. Motion spec

| Phase | Spec |
|---|---|
| Open | Translate from the edge with the soft spring. Backdrop opacity 0 → 0.4 over 200 ms ease-out |
| Close | Translate back to the edge, 220 ms ease-out, or the spring with no overshoot. Backdrop fades over 160 ms |
| Drag | 1:1 on the handle and header. The content area drags only when scrolled to its top |
| Release | Dismiss past 35 percent of the sheet height or at more than 500 px/s downward; otherwise snap to the nearest point, carrying the velocity |
| Snap points | Up to 3: peek 25 percent, half 50 percent, full 92 percent (the top of the page stays visible) |
| Overdrag up | Rubber band past full, then spring back |
| Page behind | Optional on iOS-style designs: scale the page to 0.96 with a 12 px radius behind a full sheet |

Only `transform` animates. The sheet's height is fixed while it moves.

## 3. Behavior

1. Focus moves into the sheet on open (the title or first field), is trapped while open, and returns to the trigger on close.
2. Escape, a backdrop click and the close button all dismiss. Sheets holding unsaved input ask first.
3. The drag handle is a button with a label ("Resize sheet"); Enter cycles snap points.
4. Body scroll locks without layout shift: compensate for the scrollbar width (`scrollbar-gutter: stable` or padding).
5. Bottom padding respects `env(safe-area-inset-bottom)`; inputs stay above the keyboard.
6. Content scrolls inside the sheet with `overscroll-behavior: contain`.
7. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` the title.

## 4. Patterns

With `vaul`:

```tsx
<Drawer.Root snapPoints={[0.25, 0.5, 0.92]} activeSnapPoint={snap} setActiveSnapPoint={setSnap}>
  <Drawer.Trigger asChild><button className="btn">Filters</button></Drawer.Trigger>
  <Drawer.Portal>
    <Drawer.Overlay className="sheet-backdrop" />
    <Drawer.Content className="sheet" aria-describedby={undefined}>
      <div className="sheet-handle" aria-hidden="true" />
      <Drawer.Title className="sheet-title">Filters</Drawer.Title>
      <div className="sheet-body">…</div>
    </Drawer.Content>
  </Drawer.Portal>
</Drawer.Root>
```

With the `motion` library:

```tsx
<motion.div role="dialog" aria-modal="true" aria-labelledby="sheet-title" className="sheet"
  initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={springs.soft}
  drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.1, bottom: 0.6 }}
  onDragEnd={(_, i) => (i.offset.y > height * 0.35 || i.velocity.y > 500 ? onClose() : null)} />
```

```css
.sheet { position: fixed; inset: auto 0 0; max-height: 92dvh; border-radius: var(--radius-xl) var(--radius-xl) 0 0;
  padding-bottom: max(16px, env(safe-area-inset-bottom)); background: var(--color-surface); }
.sheet-body { overflow-y: auto; overscroll-behavior: contain; }
.sheet-handle { width: 36px; height: 4px; margin: 8px auto; border-radius: 2px; background: var(--color-border-strong); }
```

The handle is decoration; the 44 px tap target is the header row around it.

## 5. Reduced motion

Open and close with an opacity fade of 150 ms or less at the final position. Dragging still works; release snaps without a spring.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Animating `height` or `bottom` | Layout work every frame, jank | `transform: translateY` |
| Distance-only dismissal | Fast flicks bounce back | Distance or velocity |
| Page scrolls behind the sheet | People lose their place | Scroll lock, `overscroll-behavior: contain` |
| Full-height sheet with no close button | Only the gesture closes it | A visible close button |
| Focus left on the page | Keyboard users type into hidden fields | Trap and return focus |
| A 4 px handle as the only target | Impossible to grab | A 44 px header row |

## Must pass before done

1. Drag, flick, snap, overdrag, Escape, backdrop and button close all behave per spec.
2. Focus trap and return verified with the keyboard.
3. /ui-verify passes with the sheet forced open (test route or query flag) and closed.

## Hand off

- /ui-gestures for custom drags, /ui-springs for the spring values.
- /ui-dialogs for desktop overlays, /ui-forms for content inside.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
