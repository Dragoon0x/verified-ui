# The Verified UI standard

Every check is measured on the rendered page or the source, never guessed. A page passes only when every check clears and the judge agrees.

| # | Area | Check | Pass | Measured at |
|---|---|---|---|---|
| 1 | Accessibility | axe scan | 0 serious or critical violations | 375, 1440 |
| 2 | Keyboard | Focus visible | Every Tab stop (up to 25 per route) shows a visible outline or a visible style change | 1440 |
| 3 | Contrast | Text contrast | ≥ 4.5:1 body, ≥ 3:1 large text (24 px, or 18.66 px bold) | 375, 1440 |
| 4 | Layout | Cumulative layout shift (largest session window, input excluded) | < 0.1 after load and a full scroll, and again on slow 4G with 4× CPU | 375, 1440; throttled at 375 |
| 5 | Layout | Horizontal overflow | None at 320 px. Content inside its own scroll container is exempt | 320 |
| 6 | Touch | Tap targets | ≥ 44 × 44 px. Inline links inside running text, and checkboxes with a 44 px label, are exempt | 375 |
| 7 | Type | Families | ≤ 2 text families, ≤ 1 code family | all |
| 8 | Type | Sizes | ≤ 6 distinct font sizes per screen (SVG text excluded) | each width |
| 9 | Type | Body line height | 1.4 to 1.6 on paragraphs and list items with 80+ characters | all |
| 10 | Type | Body line length | 45 to 75 characters per line (40 to 80 allowed for measurement error). The lower limit applies only to text blocks at least 400 px wide | 1440 |
| 11 | Spacing | Scale | Padding, gaps and vertical margins on the design.md scale, or the 4 px grid if none (2 px allowed) | all |
| 12 | Color | Raw literals | No hex, rgb, hsl or oklch literals outside token files. Custom property definitions and SVG fill and stroke attributes are exempt. In scripts and markup only color positions count, so text like "Invoice #1042" never does | source |
| 13 | Tokens | Arbitrary values | No Tailwind arbitrary px values for spacing, size, type or radius | source |
| 14 | Motion | Transitions and animations | 100 to 400 ms. No layout properties animated. No `transition: all` | all |
| 15 | Motion | Reduced motion | With prefers-reduced-motion, nothing loops and nothing runs longer than 200 ms | 1440 |
| 16 | AI tells | Blocklist | 0 hits (see blocklist.md). Text inside code elements is ignored | all |
| 17 | Runtime | Errors | Page loads with HTTP < 400 and no uncaught errors | all |
| · | Judge | Visual score | ≥ 4 out of 5 on hierarchy, alignment, density, consistency for every screenshot, with specific evidence | all |

Every check runs in the color scheme you pass (`--color-scheme dark`, `--html-attr class=dark`). Projects with a dark theme verify both.

Every check is proven by the fixture suite in `tests/run.mjs`: one page per check that must fail it, and one clean page that must pass all of them.

## How to fix each check

**1. Accessibility.** The finding names the axe rule. Common ones:
- `button-name`, `link-name`: icon-only controls need `aria-label`.
- `image-alt`: meaningful images get descriptive alt text, decorative images get `alt=""`.
- `label`: every input has a visible `<label>` tied with `for`/`id`. Placeholder is not a label.
- `aria-*`: remove invalid ARIA before adding more. Native elements first.

**2. Focus visible.** Add a global `:focus-visible { outline: 2px solid <focus token>; outline-offset: 2px; }`. Never remove the outline without a replacement that changes the element visibly (a ring with box-shadow, a border color with 3:1 contrast). The finding names each Tab stop that showed nothing.

**3. Contrast.** Move the text to a darker or lighter token (`textMuted` exists for this, and every preset's `textMuted` passes 4.5:1 on `bg` and `surface`). Never fix contrast by making text bolder alone.

**4. Layout shift.** Measured the way field data measures it: the largest burst of shifts no more than 1 s apart and no longer than 5 s, ignoring shifts within 500 ms of a tap or key press. The page is loaded, settled and scrolled top to bottom at 375 and 1440 px, then loaded again at 375 px on slow 4G (150 ms round trip, 1.6 Mbps) with the CPU 4× slower, because late images, fonts and data shift a page on a phone long before they do on a laptop. Each finding names the network, the value and the likely culprit: `unsized media`, `inserted above`, `web font swap`, `resized` or `moved`. Fix: width and height (or `aspect-ratio`) on every image, video and iframe; a reserved slot with the final min-height for banners, ads and late data; skeletons with the real row count and height; `font-display: optional` or a size-adjusted fallback for web fonts; never insert content above what the reader is looking at. For a recording with video and a before/after proof, run /ui-layout-shift. `--throttle off` skips the throttled pass; `--throttle slow-3g` makes it harsher.

**5. Overflow.** The finding lists the element sticking out. Typical causes: fixed widths (`w-[420px]`, `width: 420px`), grids without a mobile column count, long unbroken strings, tables without a scroll container. Fix with `max-width: 100%`, responsive columns, `min-width: 0` on flex children, `overflow-wrap: anywhere` for user content, `overflow-x: auto` wrappers for tables.

**6. Tap targets.** Increase padding to reach 44 px, or extend the hit area with a pseudo-element (`::before` with `inset: -8px`). Do not raise font size to fix it.

**7. Families.** Remove the extra family. Headings and body can share one family. Monospace belongs only in code, keys and data.

**8. Sizes.** Snap every size to the design.md type scale. If a screen still needs more than 6, the hierarchy is muddled: merge levels and use weight or color for the extra distinction.

**9. Line height.** Set body `line-height` from design.md (1.4 to 1.6). Headings stay tighter, they are not measured.

**10. Line length.** Constrain text containers with `max-width: 60ch`. If the check still reports over 80, step down to 55ch (`ch` is the width of a zero, wider than an average letter in most fonts). Do not shrink font size to fit.

**11. Spacing.** The finding groups off-scale values with counts and examples. Replace each with the nearest scale value. Browser default margins on headings (0.67em, 0.83em) are a common source: reset heading margins and set them from the scale.

**12. Raw color.** Replace the literal with a token (`var(--color-text-muted)`, `text-muted-foreground`, etc.). If the color is genuinely new, add it to the token file first, then use it.

**13. Arbitrary values.** Replace `p-[13px]` with the nearest scale class. If the design truly needs a new step, add it to the theme, never inline it.

**14. Motion.** Use durations from design.md. Replace `transition: all` with the exact properties. Animate `transform` and `opacity`. To animate size, animate `transform: scale` or use a FLIP technique. Height reveals use `grid-template-rows: 0fr → 1fr` or a measured transform, never `height` keyframes.

**15. Reduced motion.** Wrap motion in `@media (prefers-reduced-motion: no-preference)` or use `useReducedMotion()`. Under reduce, replace movement with an opacity change of 150 ms or less, and stop loops.

**16. AI tells.** See blocklist.md for the replacement for each tell.

**17. Runtime.** Fix the error. A page that throws is not judged.

**Judge.** Fix what the evidence names, then re-run the whole loop.
