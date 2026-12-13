---
name: ui-layout-shift
description: Find and remove layout shift with a throttled browser recording, a named culprit for every shift, and a before/after video that proves the fix. Use when the page jumps while loading, content moves before a tap, CLS is high in Lighthouse or Search Console, a banner, ad, font, image or async list pushes the page, or before shipping a page with images, embeds, web fonts or late data.
---

# ui-layout-shift

A layout shift is a visible element moving after it was painted, without the user asking for it. It makes people tap the wrong thing and lose their place. Cumulative Layout Shift (CLS) is the Core Web Vital that scores it: **0.1 or less is good, above 0.25 is poor**, judged at the 75th percentile of real visits.

This skill does not guess. It records the page on a slow phone, names the element that moved and the change that moved it, fixes causes in order of damage, and records again under the same conditions to prove the shift is gone.

## How the score works

Each shift scores `impact fraction × distance fraction`:

- **Impact fraction**: the share of the viewport covered by the moving elements, before and after the move combined.
- **Distance fraction**: the farthest any of them moved, divided by the viewport's larger side.

Worked example on a 375 × 812 phone: an image without reserved size loads above three paragraphs and pushes them down 214 px. The paragraphs covered 375 × 264 px before and 375 × 264 px after, overlapping by 50 px, so their union is 375 × 478 px: impact 478 / 812 = 0.589. Distance 214 / 812 = 0.264. Score 0.589 × 0.264 = **0.155**. One unsized image fails the page on its own.

CLS is not the sum of all shifts. It is the **largest session window**: shifts no more than 1 s apart, capped at 5 s. Shifts within **500 ms of a tap, click or key press** are excluded, because the user caused them. Scrolling and hovering are not input. Movement done with `transform` never counts.

## Gather first

1. **Pages.** List the routes that have images, video, embeds, ads, banners, web fonts, or data that arrives after first paint. Start with the highest-traffic ones.
2. **Field data, if it exists.** Search Console, CrUX or the app's own analytics: which pages have CLS above 0.1 at p75, and on which device class. Lab results find causes; field data says which pages matter.
3. **Interactions that load content.** Load more, tabs that fetch, filters, infinite scroll, form submits that show server errors, "new items" notices. Each becomes a step in the steps file.
4. **Stack details.** Image component in use (`next/image`, a CMS image helper, plain `<img>`), font loading (`next/font`, Google Fonts link, self-hosted `@font-face`), data fetching pattern (server components, Suspense, client fetch in an effect).
5. **Playwright in the project.** `npm i -D playwright && npx playwright install chromium`. `ffmpeg` on the PATH turns the frames into an annotated video; without it, raw frames are kept.

## The loop

### 1. Record the baseline

```bash
node <skills>/ui-layout-shift/scripts/shift.mjs --url http://localhost:3000 --routes /,/pricing,/blog \
  --network slow-4g --cpu 4 --label before
```

- Default widths are 375 and 1440. Default network is slow 4G (150 ms round trip, 1.6 Mbps down) with the CPU 4× slower, close to a mid-range phone on a weak signal. Use `--network slow-3g` for the worst case.
- A static file works too: `--file ./index.html` serves the file and its folder over local http so throttling applies to every asset.
- Every run loads the page, waits for the network to go quiet and fonts to finish, runs the steps, scrolls to the bottom in 70 % viewport steps to trigger lazy content, and scrolls back.
- `<skills>` is wherever the skills were installed: `.agents/skills`, `.claude/skills`, `.cursor/skills`, or the npm package (`npx verified-ui shift ...` runs the same engine).

Output in `.verified-ui/shift/before/`: `shift.md` (ranked fixes), `shift.json` (every shift with time, value, sources, cause), `report.html` (players with a jump-to-shift list) and one `video.mp4` per page and width.

### 2. Script the interactions

Shifts that happen after input but more than 500 ms later still count. A list that fetches 900 ms after "Load more" and then prepends rows fails CLS even though the user clicked. Write them down once:

```json
{
  "*":        [ { "wait": 500 } ],
  "/":        [ { "click": "text=Show newer" }, { "wait": 1600 } ],
  "/search":  [ { "type": ["input[name=q]", "invoice"] }, { "press": "Enter" }, { "waitFor": "[data-results]" }, { "wait": 800 } ],
  "/account": [ { "click": "role=tab[name=\"Billing\"]" }, { "wait": 1200 }, { "scroll": "bottom" } ]
}
```

Steps: `click`, `hover`, `type` `[selector, text]`, `press` key, `wait` ms, `waitFor` selector, `scroll` (`top`, `bottom` or a pixel offset). Selectors are Playwright selectors: CSS, `text=`, `role=`. Steps under `"*"` run on every route first. Pass the file with `--steps shift-steps.json` and keep it in the repo.

### 3. Read the report, then the video

`references/report-anatomy.md` walks through a real report column by column, including how to work the score back to the reserved height and what to do when the report looks wrong.

`shift.md` opens with **Fix in this order**: every culprit, its cause, the total shift it caused and the pages it hit, biggest first. Then a table per page:

| Column | Meaning |
|---|---|
| Time | Milliseconds after navigation, plus the second in the video |
| Value | This shift's score |
| Cause | One of the seven causes below |
| Culprit | The element that changed and caused the move |
| Moved | The elements that moved, with their old and new vertical position |

Open `report.html`, press **Show at** next to a shift and watch it at 0.25×. The orange box is where each moved element was; the red box is where it landed. Confirm with your own eyes that the named culprit is the one that changed. The engine is right most of the time; when it says `Moved by a change above it`, the video shows what grew.

### 4. Fix by cause, biggest first

Fix one cause at a time and re-run the affected page. Never fix by hiding the symptom (`overflow: hidden` on the moved element, `display: none` until loaded, a fade that still moves layout).

### 5. Prove it

```bash
node <skills>/ui-layout-shift/scripts/shift.mjs --url http://localhost:3000 --routes /,/pricing,/blog \
  --network slow-4g --cpu 4 --steps shift-steps.json --label after --compare .verified-ui/shift/before
```

Same network, CPU, widths and steps as the baseline, or the comparison means nothing. `compare.md` lists per page: CLS before and after, causes **fixed**, causes **still there**, and causes **new** since the baseline. `compare.html` plays both videos from the same moment. Done means every page under the budget, nothing still there above 0.01, and nothing new.

### 6. Guard it

- `/ui-verify` now measures CLS twice: normally at 375 and 1440, and on slow 4G with 4× CPU at 375. Keep it in CI so a regression fails the build.
- Keep `shift-steps.json` and the `after` run. Attach `compare.html` or the two videos to the pull request.

## The seven causes and their fixes

`references/stack-fixes.md` maps each cause to where it hides in Next.js, Nuxt, Astro, SvelteKit, CMS content and third-party scripts, shows metric-matched font fallbacks with the formula, and lists what the score does not count but still hurts.

### 1. Media loaded without reserved size

**In the video:** text below an image jumps down the moment the image appears, often before it finishes drawing. The browser learns an image's size from its first bytes; until then it reserves zero height.

```html
<!-- reserve the box: the browser computes the ratio from width and height before any byte arrives -->
<img src="/hero.jpg" alt="Invoice list on a phone" width="1200" height="750"
     style="max-width: 100%; height: auto">

<!-- different crops per breakpoint: give each source its own size -->
<picture>
  <source media="(max-width: 640px)" srcset="/hero-portrait.jpg" width="800" height="1000">
  <img src="/hero.jpg" alt="Invoice list on a phone" width="1200" height="750">
</picture>
```

```css
/* embeds and boxes whose content has no intrinsic size */
.video-embed { aspect-ratio: 16 / 9; width: 100%; height: auto; }
.avatar { width: 40px; height: 40px; flex: none; }
```

- `next/image` reserves space when given `width` and `height`, or `fill` inside a parent with a set size or `aspect-ratio`. `sizes` is required with `fill` for the right download, not for layout.
- CMS and user images with unknown ratios: store the width and height at upload and render them. If that is impossible, render a fixed-ratio frame (`aspect-ratio: 4 / 3; object-fit: cover`).
- `loading="lazy"` does not cause shift by itself; unsized lazy images do, while the user scrolls.

### 2. Content inserted above what the reader sees

**In the video:** everything below a new element drops at once. Typical sources: promo and cookie banners, ads, "you have unsaved changes" notices, alerts, server-side form errors, lists that prepend new items.

```css
/* a slot that exists before its content: min-height equals the final height */
.promo-slot { min-height: 104px; }
.ad-slot--leaderboard { min-height: 90px; }   /* the most common size served in that slot */

/* or take it out of the flow entirely */
.cookie-notice { position: fixed; inset: auto 16px 16px 16px; }
```

- Prepending to a feed: show a "3 new items" pill instead and insert when the user taps it (that is input) or when they are already at the top.
- Server-side form errors after submit arrive late enough to count: reserve one line under each field (`min-height` of one line of the error style) or show errors in a summary above the form that already exists, empty, before submit.
- Toasts and snackbars are always `position: fixed`. A toast that pushes the page is a bug.

### 3. Web font swapped in with different metrics

**In the video:** text reflows a few hundred milliseconds after first paint; lines change length, paragraphs change height, everything below moves.

```css
@font-face {
  font-family: "Brand";
  src: url("/fonts/brand.woff2") format("woff2");
  font-display: optional;          /* use it only if it is ready within ~100 ms; never swap later */
}

/* or keep swap and make the fallback take exactly the same space */
@font-face {
  font-family: "Brand Fallback";
  src: local("Arial");
  size-adjust: 104%;               /* example values: generate them per font */
  ascent-override: 92%;
  descent-override: 24%;
  line-gap-override: 0%;
}
body { font-family: "Brand", "Brand Fallback", sans-serif; }
```

- `next/font` generates the size-adjusted fallback automatically; use it rather than a Google Fonts `<link>`.
- Generate override values with a metrics tool (Capsize, Fontaine or the framework's font loader). Guessed numbers move text in a different way.
- Preload only the one file used above the fold: `<link rel="preload" href="/fonts/brand.woff2" as="font" type="font/woff2" crossorigin>`.

### 4. Element changed size after it was painted

**In the video:** a skeleton, spinner or empty container is replaced by real content of a different height, and everything below follows.

- Skeletons must match the final layout: the same row count as the first page of data, the same row height, the same number of text lines, the same media boxes. A three-row skeleton for a ten-row table is a shift.
- Give async regions a `min-height` equal to the loaded state's typical height. Charts: fixed height from the first paint.
- Counters, badges, prices and timers: fixed width with `font-variant-numeric: tabular-nums` so "9" becoming "1,024" does not push neighbours.
- React Suspense and route `loading` files: the fallback is the skeleton above, not a centered spinner in a short box.
- Client-only components that render after hydration (`useEffect(() => setMounted(true))`): render a placeholder with the final size on the server.

### 5. Layout property animated

**In the video:** elements slide while something animates `height`, `top`, `margin` or `padding` without the user touching anything (auto-opening panels, collapsing headers, entrance animations).

- Animate `transform` and `opacity` only. A slide-in is `translate`, not `top`. A header that shrinks on scroll uses `transform: scale` on its inner content, not `height`.
- Expanding content uses `grid-template-rows: 0fr → 1fr` and runs only in response to input, which the 500 ms rule excludes.
- Entrance animations start from the final layout position: `translateY(8px)` to `0`, never `margin-top: 8px` to `0`.

### 6. Class or style change after load

**In the video:** the page paints one state, then switches: a theme class applied late with different font sizes, a "mobile" layout chosen by JavaScript after hydration, a hidden element unhidden by a script.

- Responsive layout belongs in CSS media and container queries, not in an `isMobile` hook that changes the tree after hydration.
- Theme: apply the class in a blocking inline script in `<head>` before first paint, or use `prefers-color-scheme` in CSS. Themes must never change sizes.
- Feature flags and A/B variants that change layout: resolve on the server, or reserve the larger variant's space.

### 7. Moved by a change above it

The engine could not tie the move to one of the above. Scrub `report.html` to 0.3 s before the shift at 0.25×, find what grew or appeared above the moved element, and classify it into causes 1 to 6. Common ones: a sticky header gaining a second row, an accordion opened by a script, a carousel slide with a different height, `<details>` opened by default after hydration.

## Common traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Testing only on a fast laptop | Images and fonts arrive before first paint, so nothing shifts in the lab | Always record on slow 4G with 4× CPU at 375 px |
| Measuring only page load | Lazy images, infinite lists and late banners shift during scroll and after clicks | Keep the scroll pass on and script every loading interaction |
| `display: none` until loaded | The reveal itself is the shift | Reserve the space and fade in with opacity |
| Fixing by fade-in | Opacity changes paint, not layout; the move still happens | Fix the size, then add the fade if wanted |
| Reserving space with a guessed height | A wrong guess shifts the other way | Use the real loaded height at each breakpoint, measured in the video |
| Different conditions before and after | Throttling, width or steps changed, so the comparison proves nothing | Same command, only `--label` and `--compare` differ |

## Must pass before done

1. `shift.mjs` with the steps file: every page and width under CLS 0.1 on slow 4G with 4× CPU.
2. `compare.md` against the baseline: every cause from the baseline listed as fixed, no cause new.
3. `/ui-verify` passes, including its throttled layout-shift pass.
4. `compare.html` or both videos attached to the pull request.

## Hand off

- `/ui-loading-motion` for skeletons that match the final layout and fade in without moving it.
- `/ui-typography` for font loading and size-adjusted fallbacks.
- `/ui-stress` to record the same pages with stressed content: long names and huge numbers also change sizes late.
- `/ui-motion-perf` when the culprit is an animation.
- `/ui-verify` for the full 17-check pass.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
