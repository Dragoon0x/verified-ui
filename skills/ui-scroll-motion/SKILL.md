---
name: ui-scroll-motion
description: Add scroll-linked and scroll-triggered motion such as reveals, progress indicators, sticky headers and parallax with strict limits so pages stay fast and readable. Use when the user asks for scroll animations, reveal on scroll, parallax, scroll progress, sticky header that shrinks, scrollytelling, or says the page feels static.
---

# ui-scroll-motion

Scroll motion should help the reader keep their place. Most pages need less of it than they have.

Read `ui-motion/references/motion-contract.md` sections 5 and 8.

## Budget

Per page, at most:
- 1 scroll-linked effect (progress bar, header shrink, or one parallax layer)
- Reveals on major sections only, never on every paragraph or card
- 0 scroll hijacking (no custom smooth scroll replacing native, no snapping long pages)

## Patterns

| Pattern | Spec |
|---|---|
| Section reveal | Opacity 0 → 1 and translateY 16 px → 0, 400 ms ease-out, once, when 15 percent visible. Content must be readable without JS: start visible, add the hidden state only after JS runs |
| Staggered group reveal | Children 40 ms apart, max 6 |
| Reading progress | 2 px bar at the top, `transform: scaleX()` from the left |
| Header on scroll | Background and border appear after 8 px of scroll, 160 ms. Height never animates; use transform or a separate compact header |
| Hide header on scroll down | Translate up after 64 px down, return on any scroll up, snappy spring |
| Parallax | One layer, max 0.2× scroll speed difference, decorative images only, never text |
| Number or chart reveal | Starts when 50 percent visible, see /ui-number-motion |

## Implementation order

1. CSS scroll-driven animations (`animation-timeline: view()` and `scroll()`) where supported, with `@supports` fallback to static.
2. `IntersectionObserver` for triggered reveals. Unobserve after the first reveal.
3. The motion library's `useScroll` for linked values, applied to transform only.
4. Never a `scroll` event listener that writes layout.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
    @keyframes reveal { from { opacity: 0; transform: translateY(16px); } }
  }
}
```

## Rules

1. Content above the fold never waits for a reveal.
2. Anchor links and find-in-page land on visible content: reveals must not leave content invisible if skipped past.
3. No reveal duration over 500 ms.
4. Test on a low-end mobile profile (CPU 4× slowdown): no dropped frames during scroll.

## Reduced motion

No reveals (content simply present), no parallax, progress bars still update (they convey information).

## Done when

1. Budget respected; every effect listed with its purpose.
2. Page fully readable with JS disabled and with reduced motion.
3. /ui-verify PASS, CLS under 0.1 after a full scroll.
