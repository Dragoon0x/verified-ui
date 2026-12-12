---
name: ui-dark-mode
description: Add or fix dark mode with a real dark palette, correct elevation, images and shadows, a theme toggle that respects system preference and no flash on load. Use when the user asks for dark mode, dark theme, theme toggle, light and dark, night mode, or says dark mode looks washed out, has a white flash or poor contrast.
---

# ui-dark-mode

Dark mode is a second palette designed on purpose, not inverted colors.

## 1. Palette

| Token | Light | Dark approach |
|---|---|---|
| `bg` | Near white | Near black with the brand hue tint, L about 0.14 to 0.18 (not #000) |
| `surface` | Slightly darker than bg | Lighter than bg: elevation goes up in lightness |
| `surface-2` | One step darker | One step lighter |
| `border` | Gray step | Low contrast light line, about 10 to 14 percent white |
| `text` | Near black | Off white, L about 0.93 to 0.96, not pure white |
| `text-muted` | Mid gray, ≥ 4.5:1 | Lighter gray, ≥ 4.5:1 on bg and surface |
| `accent` | Brand step 600 | Brand step 400 to 500 so it reads on dark; recheck on-accent contrast |
| State colors | Saturated | Less saturated, lighter steps |

Rerun every contrast pair from /ui-color in dark.

## 2. Elevation and depth

- Shadows barely show on dark: express elevation with lighter surfaces and borders instead.
- Overlays (dialogs, menus) use `surface` plus a border; backdrop black at 0.6.

## 3. Media

- Logos and illustrations: provide dark variants or use `currentColor` SVGs.
- Photos: no change, or dim slightly (`filter: brightness(0.9)`) for large hero images.
- Charts: dark-specific series colors; gridlines at low contrast.
- Code blocks: a dark syntax theme.

## 4. Theme mechanism

1. Three choices: System (default), Light, Dark.
2. Store the choice in localStorage. Apply as `data-theme` or `class="dark"` on `<html>`.
3. No flash: an inline script in `<head>` sets the attribute before first paint (`next-themes` does this in Next.js).
4. `color-scheme: light dark` on `:root` (and the resolved value per theme) so form controls and scrollbars match.
5. `<meta name="theme-color">` for both schemes.
6. Toggle changes the theme instantly. No transition on every element; if a fade is wanted, use a View Transition on the root, 200 ms, off under reduced motion.

## 5. Implement

Define dark token values in the token file (`.dark { --color-bg: ... }` or `@media (prefers-color-scheme: dark)` plus the attribute override). Components should need zero changes if they already use tokens; any component with raw colors is a bug to fix with /ui-color.

## Done when

1. Every token has a dark value, contrast table passes in dark.
2. Reload in dark mode shows no light flash.
3. /ui-verify PASS on all routes in both themes: run verify once normally and once with `--color-scheme dark` (system theme) or `--html-attr class=dark` / `--html-attr data-theme=dark` (class or attribute theme).
