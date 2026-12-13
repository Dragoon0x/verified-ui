---
name: ui-scroll-motion
description: Add scroll-linked and scroll-triggered motion such as reveals, progress indicators, sticky headers and parallax with strict limits so pages stay fast and readable. Use when the user asks for scroll animations, reveal on scroll, parallax, scroll progress, sticky header that shrinks, scrollytelling, or says the page feels static.
---

# ui-scroll-motion

Scroll motion should help readers keep their place. Most pages need less of it than they have. Generated scroll motion fails by fading up every card, hiding content until JavaScript runs (so slow connections see a blank page), shrinking the header by animating its height, and hijacking the wheel with custom smooth scroll.

Read `ui-motion/references/motion-contract.md` sections 5 and 8.

## Gather first

1. Read `design.md` → motion tokens. Missing → run /ui-profile.
2. **Every scroll effect** on the page now, with what it does for the reader. Effects with no job get removed.
3. The motion library, if any (`motion` with `useScroll`, GSAP ScrollTrigger). Prefer CSS first.

## 1. Budget

Per page, at most:
- 1 scroll-linked effect (a progress bar, a header change, or one parallax layer).
- Reveals on major sections only, never on every paragraph or card.
- 0 scroll hijacking: no custom smooth scroll replacing native scrolling, no snapping on long pages.

## 2. Patterns

| Pattern | Spec |
|---|---|
| Section reveal | Opacity 0 → 1 and `translateY(16px) → 0`, 400 ms ease-out, once, when 15 percent visible |
| Staggered group | Children 40 ms apart, 6 at most; the rest arrive together |
| Reading progress | A 2 px bar at the top, `transform: scaleX()` from the left, with `role="progressbar"` only if it conveys real progress |
| Header on scroll | Background and border appear after 8 px of scroll, 160 ms. Height never animates; use transform or swap to a compact header |
| Hide header on scroll down | Translate up after 64 px down; return on any scroll up; snappy spring |
| Parallax | One layer, 0.2× speed difference at most, decorative images only, never text |
| Number or chart reveal | Starts when 50 percent visible; see /ui-number-motion |

## 3. Implementation order

1. **CSS scroll-driven animations** (`animation-timeline: view()` and `scroll()`) inside `@supports`, with a static fallback.
2. **IntersectionObserver** for triggered reveals; unobserve after the first reveal.
3. **The motion library's `useScroll`** for linked values, written to transform only.
4. Never a `scroll` event listener that reads or writes layout.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
    @keyframes reveal { from { opacity: 0; transform: translateY(16px); } }
  }
}
.progress { position: fixed; inset: 0 0 auto; height: 2px; transform-origin: left; background: var(--color-accent); }
@supports (animation-timeline: scroll()) {
  .progress { animation: grow linear both; animation-timeline: scroll(root); }
  @keyframes grow { from { transform: scaleX(0); } }
}
```

Progressive reveal with IntersectionObserver (content is visible without JavaScript):

```ts
document.documentElement.classList.add('js-reveal');          // hidden state only exists once JS runs
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}, { threshold: 0.15 });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
```

```css
@media (prefers-reduced-motion: no-preference) {
  .js-reveal [data-reveal] { opacity: 0; transform: translateY(16px); transition: opacity 400ms var(--ease-out), transform 400ms var(--ease-out); }
  .js-reveal [data-reveal].is-in { opacity: 1; transform: none; }
}
```

Header that changes without resizing:

```ts
const header = document.querySelector('.site-header')!;
new IntersectionObserver(([e]) => header.toggleAttribute('data-scrolled', !e.isIntersecting))
  .observe(document.querySelector('#top-sentinel')!);       // an empty 8 px element at the top of the page
```

## 4. Rules

1. Content above the fold never waits for a reveal.
2. Anchor links and find-in-page land on visible content: a reveal skipped past must still end visible.
3. Reveal durations stay at 400 ms or less (the verify motion range).
4. Test with 4× CPU slowdown on a phone profile: no dropped frames while scrolling (/ui-motion-perf).
5. Reveals never cause layout shift: the hidden state uses transform and opacity, never `display: none` or height.

## 5. Reduced motion

No reveals (content is simply present), no parallax. Progress bars still update; they carry information.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Fade-up on every card | Reading waits for decoration | Major sections only |
| `opacity: 0` in the base CSS | Blank page if JS fails or is slow | Add the hidden state from JS |
| Header height animates | Layout work and shift every scroll | Swap or transform |
| Scroll listener with `getBoundingClientRect` | Forced layout every frame | IntersectionObserver or scroll timelines |
| Custom smooth-scroll library | Breaks native momentum, find and accessibility | Native scrolling |
| Parallax on text | Hard to read, motion sickness | Decorative images only |

## Must pass before done

1. The budget holds; every effect is listed with its purpose.
2. The page is fully readable with JavaScript disabled and with reduced motion.
3. /ui-verify passes, and /ui-layout-shift with a scroll pass stays under 0.1.

## Hand off

- /ui-number-motion for counters revealed on scroll.
- /ui-motion-perf for frame checks, /ui-reduced-motion for the reduce variant.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
