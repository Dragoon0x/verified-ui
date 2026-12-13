---
name: ui-dialogs
description: Build modals, popovers, menus, tooltips and confirmations that open from their trigger, focus correctly and close cleanly. Use when the user asks for a modal, dialog, popover, dropdown, menu, tooltip, confirm dialog, or says the modal feels janky, appears from nowhere or traps focus wrong.
---

# ui-dialogs

Overlays should look like they came out of the thing you clicked, and go back into it. Generated overlays fail by scaling from 0 in the screen center, leaving focus behind on the page, closing on nothing, stacking two scrollbars, and asking "Are you sure?" without saying what will be lost.

Read `ui-motion/references/motion-contract.md` sections 2, 3 and 7. Use the project's primitives (Radix, Headless UI, React Aria, the native `<dialog>`) for behavior; this skill owns the motion and the rules.

## Gather first

1. Read `design.md` → motion tokens, elevation, radius. Missing → run /ui-profile.
2. The primitive library in use. Never hand-roll focus trapping when one exists.
3. **For each overlay:** what triggers it, what it holds, whether it blocks the task, and what is lost if it closes by accident.

## 1. Pick the overlay

| Need | Overlay | Modal? |
|---|---|---|
| Name an icon button | Tooltip: 400 ms hover delay, instant on focus | No |
| Short list of choices | Menu | No |
| Rich content tied to a trigger | Popover | No |
| A decision that blocks the task | Dialog | Yes |
| An irreversible action | Alert dialog with the consequence in the title | Yes |

Never use a modal for content people need to compare with the page behind it; use a drawer or inline panel.

## 2. Motion spec

| Overlay | Enter | Exit |
|---|---|---|
| Tooltip | Opacity and 4 px translate toward the trigger, 120 ms | Fade, 100 ms |
| Menu, popover | `scale(0.96) → 1` with opacity, 160 ms ease-out, `transform-origin` on the trigger side | 120 ms, same origin |
| Dialog | Backdrop fade 200 ms. Panel `scale(0.96) → 1`, opacity, `translateY(8px) → 0`, 220 ms ease-out | 160 ms to `scale(0.98)` |
| Alert dialog | Same as dialog, never a bounce | Same |

- Pointer-opened dialogs may set `transform-origin` to the click position for an origin-aware feel; keyboard-opened ones use the center.
- Moving between adjacent tooltip triggers within 300 ms skips the delay.
- All exit durations stay at or above 100 ms so the verify motion check passes.

```css
[data-radix-popper-content-wrapper] > [data-state] { transform-origin: var(--radix-popover-content-transform-origin); }
@media (prefers-reduced-motion: no-preference) {
  .popover[data-state='open'] { animation: pop-in 160ms var(--ease-out); }
  .popover[data-state='closed'] { animation: pop-out 120ms var(--ease-out); }
  .dialog[data-state='open'] { animation: dialog-in 220ms var(--ease-out); }
  .dialog[data-state='closed'] { animation: dialog-out 160ms var(--ease-out); }
}
@keyframes pop-in { from { opacity: 0; transform: scale(0.96); } }
@keyframes pop-out { to { opacity: 0; transform: scale(0.96); } }
@keyframes dialog-in { from { opacity: 0; transform: translateY(8px) scale(0.96); } }
@keyframes dialog-out { to { opacity: 0; transform: scale(0.98); } }
```

## 3. Behavior

1. **Focus:** dialogs move focus to the first meaningful element (not the close button unless nothing else exists), trap it, and return it to the trigger on close.
2. **Escape** closes every overlay, innermost first.
3. **Menus:** arrow keys move, Enter selects, typeahead jumps, Home and End work; `role="menu"` only for action menus, a listbox for selection.
4. **Outside click** closes non-modal overlays. Modal dialogs close on backdrop click unless they hold unsaved input.
5. **Collision:** popovers flip and shift to stay in the viewport with 8 px padding.
6. **Size:** dialogs 400 to 560 px for forms, `max-width: calc(100vw - 32px)`, `max-height: calc(100dvh - 32px)` with the body scrolling inside. Below 640 px, prefer a bottom sheet (/ui-sheets).
7. **Scroll lock** while a modal is open, without layout shift.

## 4. Confirmations

```tsx
<AlertDialog.Root>
  <AlertDialog.Trigger asChild><button className="btn btn-danger-quiet">Delete project</button></AlertDialog.Trigger>
  <AlertDialog.Portal>
    <AlertDialog.Overlay className="backdrop" />
    <AlertDialog.Content className="dialog">
      <AlertDialog.Title>Delete Atlas and its 14 files?</AlertDialog.Title>
      <AlertDialog.Description>This removes the project for everyone on the team. It cannot be undone.</AlertDialog.Description>
      <div className="actions">
        <AlertDialog.Cancel asChild><button className="btn">Keep project</button></AlertDialog.Cancel>
        <AlertDialog.Action asChild><button className="btn btn-danger" onClick={remove}>Delete project</button></AlertDialog.Action>
      </div>
    </AlertDialog.Content>
  </AlertDialog.Portal>
</AlertDialog.Root>
```

- The title states the consequence with the object's name; the confirm button names the action and uses the danger token.
- Default focus on the safe option for irreversible actions.
- Prefer undo (/ui-toasts) over confirmation for reversible actions.

## 5. Reduced motion

Fade only, 120 ms. No scale, no translate.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `scale(0)` from the center | Appears from nowhere | 0.96 from the trigger side |
| "Are you sure?" | Says nothing about the consequence | Name the object and what is lost |
| Tooltip on a disabled button | Disabled buttons get no pointer events | Wrap it, or explain beside the button |
| Focus left on the page | Screen readers keep reading the page | Move, trap, return |
| Dialog taller than the viewport | Buttons unreachable on phones | Scroll the body, cap the height |
| Nested modals | People lose track | One modal; step inside it |

## Must pass before done

1. Every overlay opens from its trigger side and returns there on close.
2. A keyboard pass: open, move, Escape, focus returns to the trigger.
3. /ui-verify passes with each overlay forced open.

## Hand off

- /ui-sheets for phones, /ui-toasts for undo instead of confirm.
- /ui-forms for dialog forms, /ui-command-menu for a palette overlay.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
