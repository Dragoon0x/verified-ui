---
name: ui-page-transitions
description: Add route and view transitions that show where the user went without slowing navigation, using the View Transitions API or the project's router. Use when the user asks for page transitions, route animations, view transitions, smooth navigation, tab switching animation, or says navigation feels abrupt.
---

# ui-page-transitions

Navigation motion explains direction. It never delays content. Generated page transitions fail by fading the whole screen for 600 ms, waiting on data before starting, animating the nav bar along with the page, sliding the same way forward and back, and dropping scroll position and focus.

Read `ui-motion/references/motion-contract.md` sections 2, 7 and 8.

## Gather first

1. Read `design.md` → motion tokens. Missing → run /ui-profile.
2. **The router:** Next.js App Router or Pages, React Router, Remix, Astro, SvelteKit, Nuxt, a multi-page site. This decides the implementation.
3. **Every navigation** the app has, classified with the direction map below.
4. What persists across routes: header, sidebar, tab bar, player.

## 1. Direction map

Write the map before coding:

| Navigation | Motion |
|---|---|
| Forward into a child (list → detail) | New page slides in 24 px from the right with a fade; the old page fades. 240 ms ease-out |
| Back to the parent | Reverse: the new page slides in 24 px from the left |
| Lateral (tab to tab, sibling sections) | Crossfade 160 ms, optional 8 px slide in the tab direction |
| Up the hierarchy (close detail, home) | Fade with `scale(0.98) → 1`, 200 ms |
| An element continues across pages (card → detail header) | A shared element; see /ui-shared-layout |
| Auth, errors, full context changes | A plain 160 ms fade |

## 2. Implementation order

1. **View Transitions API.** Same-document: wrap the state update in `document.startViewTransition()` when supported, falling back to an instant change. Cross-document (multi-page sites): `@view-transition { navigation: auto; }` on both pages. Framework hooks: React's `<ViewTransition>` where the project's React version ships it, Next.js's `viewTransition` flag, SvelteKit `onNavigate`, Astro `<ClientRouter />`.
2. **Router-native transitions:** `AnimatePresence` keyed by the route in React apps, Vue `<Transition>` on `<RouterView>`.
3. Never a full-screen loader as a transition.

```css
::view-transition-old(root) { animation: 160ms var(--ease-out) both vt-fade-out; }
::view-transition-new(root) { animation: 240ms var(--ease-out) both vt-slide-in; }
html[data-nav='back']::view-transition-new(root) { animation-name: vt-slide-in-back; }
html[data-nav='lateral']::view-transition-new(root) { animation: 160ms var(--ease-out) both vt-fade-in; }
@keyframes vt-fade-out { to { opacity: 0; } }
@keyframes vt-fade-in { from { opacity: 0; } }
@keyframes vt-slide-in { from { opacity: 0; transform: translateX(24px); } }
@keyframes vt-slide-in-back { from { opacity: 0; transform: translateX(-24px); } }
.site-header { view-transition-name: site-header; }            /* chrome stays put */
::view-transition-group(site-header) { animation: none; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

## 3. Direction detection

Set `data-nav` on `<html>` before the transition starts.

```ts
let index = history.state?.idx ?? 0;
function navigate(to: string, kind: 'forward' | 'back' | 'lateral' = 'forward') {
  document.documentElement.dataset.nav = kind;
  if (!document.startViewTransition) return router.push(to);
  document.startViewTransition(() => router.push(to));
}
addEventListener('popstate', (e) => {
  const next = e.state?.idx ?? 0;
  document.documentElement.dataset.nav = next < index ? 'back' : 'forward';
  index = next;
});
```

Links can also declare intent: `data-nav="lateral"` on tab links.

## 4. Rules

1. Persistent chrome (header, sidebar, tab bar) does not animate. Give it its own `view-transition-name` so it stays put.
2. The whole transition stays under 300 ms. If data is not ready, transition to the page shell with skeletons; never wait on the network to start.
3. Scroll: forward navigation lands at the top; back restores the previous position.
4. Focus moves to the new page's H1 (with `tabindex="-1"`) or main landmark, and the new title is announced.
5. No bounce on whole pages, ever.
6. Only one transition runs at a time; a new navigation mid-transition skips the old one (`transition.skipTransition()`).

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| 600 ms fade on every route | Every click feels slow | 160 to 240 ms, direction-aware |
| Waiting for data, then animating | Adds the network to every click | Animate to the shell |
| Header slides with the page | The anchor of the UI moves | Name the chrome, freeze it |
| Same slide forward and back | Direction loses meaning | Mirror for back |
| Focus left on the old link | Screen readers stay on a removed element | Focus the new H1 |
| Exit animations longer than enter | The old page lingers | Exit at 160 ms |

## Must pass before done

1. Every row of the direction map is implemented and checked in the browser, forward and back.
2. Reduced motion shows instant changes.
3. /ui-verify passes on the routes involved; layout shift stays under 0.1 across navigation (/ui-layout-shift with a navigation step).

## Hand off

- /ui-shared-layout for elements that continue across pages.
- /ui-loading-motion for the shells shown while data loads.
- /ui-navigation for the nav itself.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
