# Layout shift fixes by stack and source

SKILL.md covers the seven causes the engine reports. This file covers where those causes hide in real projects: framework image and font tools, third-party scripts, hydration, viewport units and the shifts the score does not count. Each row names the engine cause you will see in `shift.md`.

## Framework tools

| Stack | Source of shift | Engine cause | Fix |
|---|---|---|---|
| Next.js | `<img>` instead of `next/image` | media-unsized | `next/image` with `width` and `height`, or `fill` inside a sized, `position: relative` parent; `sizes` set for responsive images |
| Next.js | `next/image` with `fill` in an unsized parent | media-unsized | Give the parent `aspect-ratio` or a height at every breakpoint |
| Next.js | Fonts from a `<link>` to a font CDN | font-swap | `next/font` (it self-hosts and generates a metric-matched fallback); apply its `className` on `<html>` |
| Next.js | `loading.tsx` skeleton shorter than the page | resized, inserted-above | Skeleton blocks at the final heights per breakpoint |
| Nuxt and Vite | Web font swap | font-swap | The `fontaine` plugin generates fallback metric overrides; `@nuxt/fonts` self-hosts |
| Nuxt | `<img>` in content | media-unsized | `<NuxtImg>` with `width` and `height` |
| Astro | Images in Markdown and MDX | media-unsized | The `astro:assets` `<Image>` (infers dimensions for local images); remote images need explicit sizes |
| SvelteKit | `{#await}` blocks that render nothing while pending | inserted-above | Render a sized placeholder in the pending branch |
| React (any) | `React.lazy` with `<Suspense fallback={null}>` | inserted-above | A fallback with the component's final size |
| React (any) | Conditional banners on `useEffect` (cookie, promo, update) | inserted-above | Render the slot on the server at its final height, or overlay it (fixed position) |
| CSS-in-JS | Styles injected after first paint (FOUC) | style-change | Server-side style extraction for the library, or compile-time CSS |
| Tailwind | `hidden md:block` content swapped by JS width checks | style-change | Use CSS breakpoints only; never read `window.innerWidth` to choose markup |
| CMS content | `<img>` without dimensions in rich text | media-unsized | Transform rich text at render: add `width`/`height` from the asset API, or wrap in `aspect-ratio` boxes |

## Fonts without shift

The goal: the fallback font occupies the same space as the web font, so the swap changes the letters and nothing else.

1. Self-host the font files (WOFF2) and preload the one used above the fold:

```html
<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
```

2. Define a fallback face with metric overrides:

```css
@font-face { font-family: 'Inter'; src: url('/fonts/inter-var.woff2') format('woff2'); font-display: swap; font-weight: 100 900; }
@font-face {
  font-family: 'Inter Fallback';
  src: local('Arial');
  size-adjust: var(--computed);          /* see the formula below */
  ascent-override: var(--computed);
  descent-override: var(--computed);
  line-gap-override: var(--computed);
}
body { font-family: 'Inter', 'Inter Fallback', system-ui, sans-serif; }
```

3. Compute the overrides from real metrics (the `@capsizecss/metrics` package exports them for common fonts):

```
size-adjust        = (web.xWidthAvg / web.unitsPerEm) / (fallback.xWidthAvg / fallback.unitsPerEm)
ascent-override    = web.ascent          / (web.unitsPerEm × size-adjust)
descent-override   = |web.descent|       / (web.unitsPerEm × size-adjust)
line-gap-override  = web.lineGap         / (web.unitsPerEm × size-adjust)
```

`next/font` and `fontaine` do this automatically. Check the result by recording with the font file blocked and then allowed: line breaks and block heights should match.

| `font-display` | When |
|---|---|
| `swap` with a metric-matched fallback | Body and UI text (the default) |
| `optional` | When the brand font is a nice-to-have: no swap after the first ~100 ms, so no shift |
| `block` | Icon fonts only (and better: use SVG icons) |

## Third-party content

| Source | Engine cause | Fix |
|---|---|---|
| Ad slots | inserted-above, resized | Reserve the slot at the most common creative size per breakpoint (`min-height`); collapse only when the slot is below the viewport |
| Consent and cookie banners | inserted-above | Overlay at the bottom (`position: fixed`), never pushed into the flow at the top |
| Chat widgets and launchers | resized | Fixed position; the launcher has its final size before the script loads |
| Embeds (video, maps, social posts) | media-unsized, resized | A wrapper with `aspect-ratio` (`16 / 9` for video); social posts get a `min-height` close to their rendered size, and a facade that loads on click |
| A/B testing scripts | style-change | Server-side experiments; client-side tools only with their anti-flicker snippet and changes below the fold |
| Personalization ("Welcome back, Ana") | resized | Render the same height for both states; swap text, not blocks |
| Review and rating widgets | inserted-above | A reserved container with the widget's final height |

## Async content

| Pattern | Fix |
|---|---|
| Data list replacing a skeleton | Skeleton rows at the real row height and count; measure the loaded height at 375 and 1440 px in the video |
| "Load more" appending | Append below the button only; keep the button in place; no insertion above the reading position |
| Realtime inserts at the top | Show a "3 new" pill; insert on click, then scroll to top intentionally |
| Error banners above content | Place errors inside the widget that failed, or overlay them |
| Images in a grid from an API | `aspect-ratio` on the card media from the API's width and height, or a fixed ratio with `object-fit: cover` |
| Accordions opening on load (from URL hash) | Open on the server render, not after hydration |

## Hydration and rendering

- **Server and client render different heights.** Dates, random content, `window` checks and user-specific content that the server cannot know: render a stable placeholder of the final size on both, then fill it.
- **Client-only components** (`dynamic(() => import(...), { ssr: false })`): give the wrapper the component's final size.
- **`content-visibility: auto`** without `contain-intrinsic-size` collapses offscreen sections and shifts the scrollbar while scrolling: always pair it, e.g. `contain-intrinsic-size: auto 600px`.

## Viewport and scrollbars

| Source | Fix |
|---|---|
| `100vh` heroes on phones jump as the browser toolbar shows and hides | `100svh` (small viewport) for layout; `100dvh` only for full-screen overlays |
| Scrollbar appearing when content grows past one screen | `scrollbar-gutter: stable` on `html` |
| Modal scroll lock removes the scrollbar | Compensate with padding equal to the scrollbar width, or `scrollbar-gutter: stable` |
| Sticky header that changes height on scroll | Fixed height; change background and shadow, not size |

## Interaction states

| Source | Fix |
|---|---|
| Bold text on hover or active tab | Reserve the bold width: render a hidden bold copy (`::after { content: attr(data-label); font-weight: 600; visibility: hidden; height: 0; display: block; }`) |
| Borders added on focus or selection | Keep a transparent border of the same width at rest, or use `outline` / `box-shadow` |
| Buttons whose label changes ("Save" → "Saving…") | Lock `min-width` to the widest label |
| Validation messages appearing under fields | Reserve one line under fields that validate, or accept the shift as user-initiated (inside 500 ms of input it is not counted, but it still moves the button under the finger) |
| Inline toasts and alerts | Overlay them instead of inserting into the flow |

## What the score does not count, and still hurts

- **Shifts within 500 ms after a tap, click or key press** are excluded as expected. The engine's `--steps` still records them so you can judge them: content jumping under the pointer is a real problem even when unscored.
- **Transforms.** Animating `transform` never counts as a layout shift. A carousel sliding is fine; a carousel whose height changes per slide is not.
- **Scroll anchoring** hides some insert-above shifts in browsers that support it by adjusting the scroll position; browsers without it show the full jump. Fix the insert rather than relying on anchoring.
- **Shifts inside iframes** count toward the iframe's own document, not the page. Embeds still need reserved space.
- **Single-page apps.** CLS covers the whole life of a page load, so in the field a score reported for one URL can include shifts from routes visited later without a reload. Record each route as its own page load to attribute shifts correctly.

## Field data

Lab recordings find causes; field data says how many people hit them.

```ts
import { onCLS } from 'web-vitals/attribution';
onCLS(({ value, attribution }) => {
  navigator.sendBeacon('/vitals', JSON.stringify({
    value, target: attribution.largestShiftTarget, time: attribution.largestShiftTime, url: location.pathname,
  }));
}, { reportAllChanges: false });
```

Group by `target` to find the culprit element across real sessions, then reproduce it with `shift.mjs --steps` and fix it with the loop in SKILL.md.
