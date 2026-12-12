---
name: ui-page-transitions
description: Add route and view transitions that show where the user went without slowing navigation, using the View Transitions API or the project's router. Use when the user asks for page transitions, route animations, view transitions, smooth navigation, tab switching animation, or says navigation feels abrupt.
---

# ui-page-transitions

Navigation motion explains direction. It never delays content.

Read `ui-motion/references/motion-contract.md` sections 2, 7 and 8.

## Direction map

Write the map before coding. Classify every navigation the app has:

| Navigation | Motion |
|---|---|
| Forward into a child (list → detail) | New page slides in 24 px from the right with fade, old page fades. 240 ms ease-out |
| Back to parent | Reverse: content slides in from the left 24 px |
| Lateral (tab to tab, sibling sections) | Crossfade 160 ms, optional 8 px slide in tab direction |
| Up the hierarchy (close detail, home) | Fade and scale 0.98 → 1, 200 ms |
| Element continues across pages (card → detail header) | Shared element, see /ui-shared-layout |
| Auth, errors, full context changes | Plain fade 160 ms |

## Implementation order

1. **View Transitions API** (same-document SPA or Next.js App Router with `experimental.viewTransition`, or cross-document with `@view-transition { navigation: auto; }` for MPAs). Wrap state updates in `document.startViewTransition()` when supported, fall back to an instant change.
2. Router-native transitions (`AnimatePresence` with the route key in React apps, Astro transitions, SvelteKit `onNavigate` + view transitions).
3. Never a full-screen loader as a transition.

```css
::view-transition-old(root) { animation: 160ms cubic-bezier(0.22, 1, 0.36, 1) both vt-fade-out; }
::view-transition-new(root) { animation: 240ms cubic-bezier(0.22, 1, 0.36, 1) both vt-slide-in; }
@keyframes vt-fade-out { to { opacity: 0; } }
@keyframes vt-slide-in { from { opacity: 0; transform: translateX(24px); } }
html[data-nav="back"]::view-transition-new(root) { animation-name: vt-slide-in-back; }
@keyframes vt-slide-in-back { from { opacity: 0; transform: translateX(-24px); } }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```

Set `data-nav` on `<html>` before the transition based on the direction map (history index comparison or explicit link intent).

## Rules

1. Persistent chrome (nav bar, sidebar, tab bar) does not animate. Give it its own `view-transition-name` so it stays put.
2. Total transition under 300 ms. If data is not ready, transition to the page shell with skeletons, never wait on the network to start.
3. Scroll: forward navigation lands at top, back navigation restores the previous scroll position.
4. Focus moves to the new page's H1 (or main landmark) after navigation and screen readers announce the new title.
5. Never animate the whole page with a bounce.

## Done when

1. Every row of the direction map is implemented and checked in the browser, forward and back.
2. Reduced motion shows instant changes.
3. /ui-verify PASS on the routes involved, CLS under 0.1 across navigation.
