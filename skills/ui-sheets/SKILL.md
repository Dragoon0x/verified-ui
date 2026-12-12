---
name: ui-sheets
description: Build bottom sheets, side drawers and panels with snap points, drag to dismiss, correct focus handling and native-feeling motion. Use when the user asks for a bottom sheet, drawer, side panel, slide-over, mobile modal, filters panel, or says the drawer jumps or feels wrong.
---

# ui-sheets

Sheets come from an edge, stay attached to it, and go back the way they came.

Read `ui-motion/references/motion-contract.md`. Check the Kinetiq registry for a sheet or drawer component first. If the project uses Radix or shadcn, `vaul` is the common drawer base; use it if it is already installed.

## Choose the container

| Situation | Container |
|---|---|
| Mobile, short task (filters, share, actions) | Bottom sheet |
| Mobile, long form or content | Full-height sheet with a header and close button |
| Desktop, edit a record without losing the list | Right side drawer, 400 to 560 px |
| Desktop, navigation | Left drawer only below 1024 px; persistent sidebar above |

## Motion spec

| Phase | Spec |
|---|---|
| Open | Translate from the edge, soft spring. Backdrop opacity 0 → 0.4 over 200 ms ease-out. |
| Close | Translate back to the edge, 220 ms ease-out or the spring with no overshoot. Backdrop fades over 160 ms. |
| Drag | 1:1 tracking on the handle and header. Content area drags only when scrolled to top. |
| Release | Dismiss if dragged past 35 percent of sheet height or velocity > 500 px/s downward. Otherwise snap to the nearest snap point. |
| Snap points | Up to 3: peek (25 percent), half (50 percent), full (92 percent, leave the top visible). |
| Overdrag up | Rubber band past full, then spring back. |
| Background | Optional: scale the page to 0.96 with 12 px radius behind a full sheet on iOS-style designs. |

## Behavior

1. Focus moves into the sheet on open (first focusable or the title), is trapped while open, and returns to the trigger on close.
2. Escape, backdrop click and the close button all dismiss. The drag handle has an accessible label and responds to keyboard (Enter cycles snap points).
3. Body scroll locks while open without layout shift: compensate for the scrollbar width.
4. Respect `env(safe-area-inset-bottom)` padding.
5. Content inside scrolls independently. The sheet height never animates; only transform does.
6. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` the title.

## Reduced motion

Open and close with a 150 ms opacity fade at the final position. Dragging still works; release snaps instantly.

## Done when

1. Drag, flick, snap, overdrag, Escape, backdrop and button close all behave per spec.
2. Focus trap and return verified with the keyboard.
3. /ui-verify PASS with the sheet open (force it open with a test route or query param) and closed.
