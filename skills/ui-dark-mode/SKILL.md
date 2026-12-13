---
name: ui-dark-mode
description: Add or fix dark mode with a real dark palette, correct elevation, images and shadows, a theme toggle that respects system preference and no flash on load. Use when the user asks for dark mode, dark theme, theme toggle, light and dark, night mode, or says dark mode looks washed out, has a white flash or poor contrast.
---

# ui-dark-mode

Dark mode is a second palette designed on purpose, not inverted colors. It fails in predictable ways: pure black backgrounds that glare, gray text that drops below readable, light-theme greens and blues reused on dark, shadows that vanish, and a white flash on every load. This skill avoids all five.

## Gather first

1. The token file and design.md `colors`. Components must already use tokens; any raw color is a bug for /ui-color first.
2. How the theme is applied today, if at all: `prefers-color-scheme` only, a class (`.dark`), or an attribute (`data-theme`). Keep the existing mechanism.
3. Assets that assume a light background: logos, illustrations, screenshots, charts, code blocks, embedded maps and videos.
4. Whether the framework renders on the server (Next.js, Remix, SvelteKit, Astro): the theme must be known before first paint.

## 1. The dark palette

| Token | Light | Dark |
|---|---|---|
| `bg` | Near white | Near black tinted with the brand hue, OKLCH L about 0.14 to 0.18. Never `#000` |
| `surface` | Slightly off bg | **Lighter** than bg: elevation goes up in lightness |
| `surface-2` | One step darker | One step lighter |
| `border` | Gray step | A low-contrast light line, about 10 to 14% white |
| `text` | Near black | Off white, L about 0.93 to 0.96. Never pure `#fff` on near black for body |
| `text-muted` | Mid gray, ≥ 4.5:1 | Lighter gray, ≥ 4.5:1 on bg **and** surface |
| `accent` | Brand step 600 | Brand step 400 to 500 so it reads on dark; recheck on-accent |
| States | Saturated text steps | Lighter, slightly less saturated steps; tints at about 12 to 16% |

Rerun every contrast pair from /ui-color in dark. The common failures: text-muted on surface (passes on bg, fails on cards), on-accent white text on a lightened accent, and state text on its tint.

## 2. Elevation and depth

- Shadows barely show on dark. Express elevation with lighter surfaces plus a 1 px border (white at about 10%).
- Dialogs, menus and popovers: `surface` plus a border; the backdrop is black at about 60%.
- Hover states go one step lighter, not darker.
- Focus rings: a lighter accent step with 3:1 against the surface it sits on.

## 3. Media and content

| Content | Treatment |
|---|---|
| Logos, icons, simple illustrations | `currentColor` SVGs, or a dark variant via `<picture><source srcset="logo-dark.svg" media="(prefers-color-scheme: dark)">` |
| Photos | Unchanged; for large hero photos, `filter: brightness(0.9)` |
| Screenshots of the product | Dark screenshots in dark mode, or a frame that separates them from the page |
| Charts | Dark series colors chosen for dark, gridlines at low contrast; see /ui-charts |
| Code blocks | A dark syntax theme |
| Form controls and scrollbars | `color-scheme: dark` so the browser draws dark ones |

## 4. The theme mechanism

1. Three choices: **System** (default), Light, Dark. Store the choice in `localStorage`; System means no stored value.
2. Apply as `class="dark"` or `data-theme="dark"` on `<html>`, plus `color-scheme` on the root for each theme.
3. **No flash.** A tiny blocking script in `<head>` sets the attribute before first paint. In Next.js, `next-themes` does this; elsewhere:

```html
<script>
  (() => {
    const stored = localStorage.getItem('theme');
    const dark = stored ? stored === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  })();
</script>
```

4. Tokens:

```css
:root { color-scheme: light; --color-bg: oklch(0.99 0.002 90); --color-text: oklch(0.22 0.01 90); }
:root[data-theme="dark"] { color-scheme: dark; --color-bg: oklch(0.16 0.004 90); --color-text: oklch(0.94 0.004 90); }
/* Tailwind v4 class strategy: @custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *)); */
```

5. `<meta name="theme-color">` per scheme, or set it from the `--bg` token at runtime so it can never drift.
6. The toggle changes the theme instantly. Never `transition: all` on every element for the switch; if a fade is wanted, use a View Transition on the root for 200 ms, skipped under reduced motion.
7. The toggle is a real control: a segmented group or a menu with System, Light and Dark, each with a visible label and `aria-pressed` or menu semantics.

## 5. Procedure

1. Write dark values for every token in the token file.
2. Compute the contrast table in dark; fix failures by moving steps.
3. Swap assets that assume light backgrounds.
4. Add the no-flash script and the toggle.
5. Verify in both themes (below). Fix every dark-only failure.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `#000` background, `#fff` text | Glare, halation, eye strain | Tinted near black and off white |
| Same accent and state colors as light | Blue and green text drop under 4.5:1 on dark | Lighter steps chosen for dark |
| Shadows for elevation | Invisible on dark | Lighter surfaces plus borders |
| `filter: invert(1)` on the page | Inverts photos and brand colors | A designed palette |
| Theme read in `useEffect` | Light flash on every load | Blocking head script or next-themes |
| Only testing light | Dark ships broken | Verify both themes every time |

## Must pass before done

1. Every token has a dark value; the contrast table passes in dark.
2. A reload in dark shows no light flash (watch it with throttled CPU).
3. /ui-verify passes on all routes in both themes: once normally, once with `--color-scheme dark` (system theme) or `--html-attr class=dark` / `--html-attr data-theme=dark` (class or attribute theme).

## Hand off

- /ui-color when tokens are missing or components use raw colors.
- /ui-charts for dark chart palettes.
- /ui-verify in both themes.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
