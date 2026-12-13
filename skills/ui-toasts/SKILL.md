---
name: ui-toasts
description: Build a toast and notification system that stacks, swipes away, pauses on hover, offers undo and never covers the primary action. Use when the user asks for toasts, snackbars, notifications, success messages, undo after delete, or says notifications pile up or cover content.
---

# ui-toasts

A toast confirms something happened or offers one chance to undo it. Nothing more. Generated toasts fail by appearing for results already visible on screen, vanishing before anyone can read them, piling up into a tower, covering the Save button on phones, and being silent to screen readers.

Read `ui-motion/references/motion-contract.md`. If the project already uses a toast library (Sonner, react-hot-toast, Radix Toast), configure it to this spec instead of building a new one.

## Gather first

1. Read `design.md` → tokens, motion. Missing → run /ui-profile.
2. **Every place that shows a message** after an action: success, error, undo. Decide per row whether a toast is right (table below).
3. Fixed UI on phones: bottom nav, floating buttons, sticky footers. Toasts must clear them.

## 1. When to use a toast

| Message | Use |
|---|---|
| Action succeeded and the result is not visible | Toast, 4 s |
| Action succeeded and the result is visible | No toast |
| Reversible destructive action | Toast with Undo, 6 s |
| Error the user can retry | Toast with Retry, stays until dismissed |
| Error tied to a field or widget | Inline error, not a toast |
| Something needs a decision | Dialog, not a toast |

Reading time rule: at least 4 s, plus 1 s per 10 words beyond 10.

## 2. Layout

- Bottom-center on phones above the safe area and any bottom nav; bottom-right on desktop, 24 px from the edges. Move away from the primary action when they overlap.
- 360 px wide on desktop; full width minus 32 px on phones.
- Stack: newest in front, the front toast fully visible and 2 peeking behind, each offset 8 px and scaled 0.95 and 0.90. Hovering or focusing the stack expands it into a list with 8 px gaps.
- 3 visible at most; older ones queue.

## 3. Motion

| Phase | Spec |
|---|---|
| Enter | From the stack edge: `translateY(16px) → 0` with opacity, default spring |
| Stack shift | Toasts behind move with the snappy spring |
| Exit (timeout or close) | Opacity and `translateY(8px)`, 160 ms |
| Exit (swipe) | Fly out in the swipe direction with the release velocity |
| Swipe | Horizontal, threshold 30 percent of the width or 500 px/s (see /ui-gestures) |

## 4. Behavior

1. Timers pause on hover, on focus inside the toast, and while the tab is hidden (`visibilitychange`).
2. Undo restores immediately and confirms briefly ("Invoice restored").
3. Content: an icon by type, a one-line title, an optional one-line description, at most one action, and a close button.
4. The region is a labelled landmark (`aria-label="Notifications"`). Success and info toasts use `role="status"`; errors use `role="alert"`. The region exists in the DOM before the first toast so announcements fire.
5. A keyboard shortcut (F6 or Alt+T) moves focus to the region when an action toast is visible.
6. Never toast on page load; never toast the same message twice in a row (merge with a count).

## 5. Patterns

No toast library, or one that cannot meet this spec? `references/system.md` builds the whole system: the API, a store with duplicate replacement and reading-time durations, pausing timers, the region, stack geometry, keyboard access and a check table.

With Sonner:

```tsx
<Toaster position="bottom-right" offset={24} visibleToasts={3} closeButton
  toastOptions={{ duration: 4000, classNames: { toast: 'toast', actionButton: 'btn btn-sm' } }} />

toast('Invoice deleted', {
  description: 'INV-1042 for Northwind',
  duration: 6000,
  action: { label: 'Undo', onClick: () => restore(id) },
});
toast.error('Payment failed to send', { duration: Infinity, action: { label: 'Retry', onClick: retry } });
```

Undo without lying: remove the item from the UI at once, but delay the server delete until the toast expires, or soft-delete and restore.

```ts
function deleteWithUndo(id: string) {
  hide(id);
  const timer = setTimeout(() => api.delete(id), 6000);
  toast('Invoice deleted', { duration: 6000, action: { label: 'Undo', onClick: () => { clearTimeout(timer); show(id); toast('Invoice restored'); } } });
}
```

```css
@media (max-width: 639px) {
  [data-sonner-toaster] { bottom: calc(var(--bottom-nav-h, 0px) + max(16px, env(safe-area-inset-bottom))) !important; }
}
```

## 6. Reduced motion

Fade in and out, 120 ms. Stack offsets stay; nothing moves between states.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Toast for a visible result | Noise; people learn to ignore toasts | No toast |
| 2 s duration | Too short to read or press Undo | 4 s, 6 s with an action |
| Errors that vanish | People miss what failed | Stay until dismissed |
| Toast over the bottom nav or Save | Blocks the next action | Offset above fixed UI |
| Region created with the first toast | Screen readers miss it | Render the region at startup |
| "Success!" | Says nothing | Name what happened |

## Must pass before done

1. Success, error with retry, and undo flows all work; timers pause on hover, focus and hidden tabs.
2. Swipe, close button and keyboard all dismiss.
3. /ui-verify passes with 3 toasts forced visible on phone and desktop, with the primary action still reachable.

## Hand off

- /ui-gestures for swipe, /ui-copy for messages.
- /ui-dialogs when a decision is needed, /ui-empty-states for inline errors.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
