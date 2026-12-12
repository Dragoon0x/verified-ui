---
name: ui-reduced-motion
description: Make every animation in the app respect prefers-reduced-motion with designed alternatives, not just disabled motion, and add an in-app motion setting when needed. Use when the user mentions reduced motion, motion sensitivity, vestibular, accessibility for animation, motion settings, or the verify report fails the reduced-motion check.
---

# ui-reduced-motion

Reduced motion means less movement, not less feedback. Every state change stays visible.

## 1. Find every source

Run /ui-verify: the reduced-motion check lists animations still running under `reduce`. Then grep:

```bash
grep -rnE "animation|@keyframes|animate\(|motion\.|whileInView|useScroll|parallax|autoplay|lottie|scroll-behavior: smooth" --include=*.{tsx,jsx,ts,js,css,scss} src app components styles 2>/dev/null
```

## 2. Replace, do not just remove

| Original | Reduced alternative |
|---|---|
| Slide, scale, rotate on enter or exit | Opacity fade, 150 ms or less |
| Shared element morph | Crossfade between states |
| Parallax, scroll-linked transforms | Static |
| Auto-playing carousel, marquee, video background | Paused with a play control |
| Looping decorative animation | Static frame |
| Shimmer skeleton | Static skeleton |
| Spinner | Keeps spinning slower (1.5 s), or static "Loading…" text |
| Smooth scroll to anchor | Instant jump |
| Swipe gestures | Still work, release snaps instantly |
| Toggle thumb slide | Instant position change, color still changes |
| Progress bars | Still update (information) |

## 3. Implement once, globally

CSS baseline in the global stylesheet:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

That is the safety net, not the design. Then add specific alternatives (fades) for important transitions so they still communicate.

JS: one hook or helper (`useReducedMotion()` from the motion library, or `matchMedia('(prefers-reduced-motion: reduce)')` with a change listener) used by every animated component. Motion library: `<MotionConfig reducedMotion="user">` at the root.

## 4. In-app setting (when the app is animation-heavy)

Add Settings → Accessibility → Motion: System (default), Reduced, Full. Store it, apply via a `data-motion` attribute on `<html>`, and make the CSS and hook read both the attribute and the media query.

## Done when

1. /ui-verify reduced-motion check PASS on every route.
2. With reduce on, every state change is still perceivable.
3. The global safety net and the shared hook exist and are used.
