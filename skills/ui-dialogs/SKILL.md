---
name: ui-dialogs
description: Build modals, popovers, menus, tooltips and confirmations that open from their trigger, focus correctly and close cleanly. Use when the user asks for a modal, dialog, popover, dropdown, menu, tooltip, confirm dialog, or says the modal feels janky, appears from nowhere or traps focus wrong.
---

# ui-dialogs

Overlays should look like they came out of the thing you clicked, and go back into it.

Read `ui-motion/references/motion-contract.md` sections 2, 3 and 7. Use the project's primitives (Radix, Headless UI, React Aria) for behavior; this skill owns the motion and the rules.

## Pick the right overlay

| Need | Overlay | Modal? |
|---|---|---|
| Label for an icon | Tooltip, 400 ms hover delay, instant on focus | No |
| Short choice list | Menu | No |
| Rich content tied to a trigger | Popover | No |
| Decision that blocks the task | Dialog | Yes |
| Irreversible action | Alert dialog with the consequence in the title | Yes |

Never use a modal for content the user needs to compare with the page behind it.

## Motion spec

| Overlay | Enter | Exit |
|---|---|---|
| Tooltip | opacity 0 → 1 and translate 4 px toward the trigger, 120 ms | 80 ms fade |
| Menu, popover | `scale(0.96) → 1` and opacity, 160 ms ease-out, `transform-origin` on the trigger side (use the library's `--radix-popover-content-transform-origin` or equivalent) | 120 ms, same origin |
| Dialog | Backdrop fade 200 ms. Panel `scale(0.96) → 1`, opacity, translateY 8 px → 0, 220 ms ease-out | 160 ms, scale 0.98 |
| Alert dialog | Same as dialog, no bounce, ever | Same |

When opened by pointer, set `transform-origin` to the click position relative to the dialog for an origin-aware feel. Keyboard-opened dialogs use the center.

Skip tooltip delay when moving between adjacent tooltip triggers within 300 ms.

## Behavior

1. Focus: dialogs move focus to the first meaningful element (not the close button unless nothing else exists), trap it, return it to the trigger on close.
2. Escape closes every overlay, innermost first.
3. Menus: arrow keys move, Enter selects, typeahead jumps to items, Home and End work.
4. Clicking outside closes non-modal overlays. Modal dialogs close on backdrop click unless they hold unsaved input.
5. Popovers flip and shift to stay in the viewport with 8 px collision padding.
6. Dialog width: 400 to 560 px for forms, max `calc(100vw - 32px)`. On mobile below 640 px, prefer a bottom sheet (/ui-sheets).
7. Destructive confirm button names the action and uses the danger token. Default focus on Cancel for irreversible actions.

## Reduced motion

Fade only, 120 ms. No scale, no translate.

## Done when

1. Every overlay opens from its trigger side and returns there on close.
2. Keyboard pass: open, navigate, Escape, focus returns.
3. /ui-verify PASS with each overlay forced open.
