---
name: ui-toasts
description: Build a toast and notification system that stacks, swipes away, pauses on hover, offers undo and never covers the primary action. Use when the user asks for toasts, snackbars, notifications, success messages, undo after delete, or says notifications pile up or cover content.
---

# ui-toasts

A toast confirms something happened or offers one chance to undo it. Nothing more.

Read `ui-motion/references/motion-contract.md`. If the project already uses a toast library, configure it to this spec instead of building a new one.

## When to use a toast

| Message | Use |
|---|---|
| Action succeeded and the result is not visible | Toast, 4 s |
| Action succeeded and the result is visible | No toast |
| Reversible destructive action | Toast with Undo, 6 s |
| Error the user can retry | Toast with Retry, stays until dismissed |
| Error tied to a field or widget | Inline error, not a toast |
| Something needs a decision | Dialog, not a toast |

## Layout

- Position: bottom-center on mobile above the safe area and any bottom nav; bottom-right on desktop, 24 px from the edges. Move away from the primary action if they overlap.
- Width: 360 px desktop, full width minus 32 px on mobile.
- Stack: newest in front. Show the front toast fully and peek 2 behind it, each offset 8 px and scaled 0.95, 0.90. Hovering the stack expands it into a list with 8 px gaps.
- Max 3 visible. Older ones queue.

## Motion

| Phase | Spec |
|---|---|
| Enter | From the stack edge: translateY 16 px → 0 and opacity, default spring |
| Stack shift | Toasts behind move with the snappy spring |
| Exit (timeout) | Opacity and translateY 8 px, 160 ms |
| Exit (swipe) | Fly out in the swipe direction with release velocity |
| Swipe | Horizontal on desktop and mobile, threshold 30 percent of width or 500 px/s (see /ui-gestures) |

## Behavior

1. Timers pause on hover, on focus within the toast, and while the tab is hidden.
2. Undo restores immediately and shows a short confirmation ("Restored").
3. Content: icon by type, one line title, optional one line description, at most one action plus a close button.
4. Region: `role="region"` with `aria-label="Notifications"`. Each toast `role="status"` (success, info) or `role="alert"` (errors).
5. A keyboard shortcut (F6 or Alt+T) moves focus to the toast region when an action toast is visible.
6. Never toast on page load.

## Reduced motion

Fade in and out, 120 ms. Stack offsets stay, no movement between states.

## Done when

1. Success, error with retry, and undo flows all work; timers pause on hover and focus.
2. Swipe, close button and keyboard all dismiss.
3. /ui-verify PASS with 3 toasts forced visible on mobile and desktop, and the primary action still reachable.
