---
name: ui-typography
description: Set up or fix the type system including families, scale, weights, line height, measure, numerals and font loading so every screen reads clearly and passes the type checks. Use when the user asks about fonts, typography, type scale, headings, text looks off, too many font sizes, font loading flash, or the verify report fails type checks.
---

# ui-typography

Type is most of the interface. Most screens read badly for three reasons: too many sizes doing the same job, lines that run too long, and fonts that swap in late and move the page. This skill fixes all three with roles, a short scale, measured lines and fonts that load without shift.

## Gather first

1. design.md `fonts` and `typeScale`. If missing, run /ui-profile.
2. Every size actually in use: the profile reports counts per size; `grep -rhoE "text-(xs|sm|base|lg|xl|[0-9]xl)|font-size:\s*[0-9.]+(px|rem)" src app components | sort | uniq -c | sort -rn` gives the same view.
3. The font loading path: `next/font`, a Google Fonts `<link>`, `@font-face` in CSS, or system fonts.
4. Scripts the product must support: Latin only, Latin Extended (Vietnamese, Polish), Cyrillic, Greek, CJK, Arabic, Hebrew. This decides the family.
5. The densest screen (tables, dashboards) and the most editorial one (landing, docs). The scale must serve both.

## 1. Define roles before sizes

Every text element maps to exactly one role. Seven roles cover a whole product; a screen uses six sizes at most (the verify engine enforces it per screen).

| Role | Size (px) | Weight | Line height | Tracking | Used for |
|---|---|---|---|---|---|
| Display | 40 to 64 | 600 to 700 | 1.05 to 1.15 | −0.02 to −0.035em | Marketing H1 only |
| Title | 24 to 32 | 600 | 1.2 | −0.01 to −0.02em | Page H1 in the app |
| Heading | 18 to 22 | 600 | 1.3 | −0.01em | Section H2 and H3, card titles that matter |
| Body | 15 to 17 | 400 | 1.5 | 0 | Paragraphs, descriptions, table cells in roomy layouts |
| Small | 13 to 14 | 400 | 1.45 | 0 | Meta, helper text, captions, dense table cells |
| Label | 13 to 14 | 500 | 1.2 | 0 | Buttons, inputs, table headers, tabs |
| Code | 13 to 14 | 400 | 1.5 | 0 | Code, keys, IDs |

A typical product scale: `12, 14, 16, 20, 24, 32` (plus 48 or 56 on marketing pages only). Dense data products: `12, 13, 14, 16, 20, 24`. Editorial: `14, 16, 18, 24, 32, 48`.

Hierarchy comes from **size, weight and color together**. When two levels feel too close, change weight or color before adding a size.

## 2. Families

| Product | Choice | Why |
|---|---|---|
| Product UI, SaaS, dashboards | One neo-grotesque or geometric sans (Inter, Geist, IBM Plex Sans, system-ui) | Neutral, wide weight range, tabular figures |
| Editorial, brand sites | A serif or expressive sans for Display and Title, the UI sans for everything else | Contrast where it is read, clarity where it is used |
| Code, IDs, keys | One monospace (Geist Mono, JetBrains Mono, IBM Plex Mono, ui-monospace) | Fixed width for alignment |

Check before choosing: the weights you use exist (variable fonts cover all), tabular figures exist (`font-feature-settings: "tnum"`), and the scripts your users need are covered. Two text families plus one mono is the maximum (verify check: type families).

## 3. Implement the scale as tokens

Tailwind v4 pairs a line height with each size:

```css
@theme {
  --font-sans: "Geist", "Geist Fallback", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;
  --text-xs: 0.75rem;   --text-xs--line-height: 1.45;
  --text-sm: 0.875rem;  --text-sm--line-height: 1.45;
  --text-base: 1rem;    --text-base--line-height: 1.5;
  --text-lg: 1.25rem;   --text-lg--line-height: 1.3;
  --text-xl: 1.5rem;    --text-xl--line-height: 1.2;
  --text-2xl: 2rem;     --text-2xl--line-height: 1.2;
}
```

Plain CSS:

```css
:root {
  --fs-small: 0.875rem; --fs-body: 1rem; --fs-heading: 1.25rem; --fs-title: 2rem;
  --lh-tight: 1.2; --lh-snug: 1.3; --lh-body: 1.5;
}
h1 { font-size: var(--fs-title); line-height: var(--lh-tight); letter-spacing: -0.015em; font-weight: 600; }
h2 { font-size: var(--fs-heading); line-height: var(--lh-snug); letter-spacing: -0.01em; font-weight: 600; }
body { font-size: var(--fs-body); line-height: var(--lh-body); }
```

Then replace every ad hoc size with a role. Map each size in use to the nearest scale step, merge levels that only differ by 1 px, and list the merges for the user.

## 4. Load fonts without shift

A web font that arrives after first paint reflows every line it touches. That is layout shift (see /ui-layout-shift) and it also flashes.

| Stack | Do this |
|---|---|
| Next.js | `next/font/google` or `next/font/local`. It self-hosts, preloads and generates a size-adjusted fallback automatically. Apply `className` on `<html>` |
| Vite, Astro, others | Self-host WOFF2 via `@fontsource-variable/<name>`, `font-display: swap`, and a fallback `@font-face` with `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override` generated by Capsize or Fontaine |
| Brand font that must never swap | `font-display: optional`: used only if ready within about 100 ms, never swapped later |

```css
@font-face {
  font-family: "Geist Fallback";
  src: local("Arial");
  size-adjust: 104%;            /* example values: generate per font, never guess */
  ascent-override: 92%;
  descent-override: 24%;
  line-gap-override: 0%;
}
```

- Preload only the one or two files used above the fold: `<link rel="preload" as="font" type="font/woff2" href="/fonts/geist.woff2" crossorigin>`.
- Subset to the scripts you need; prefer one variable file over four static weights.
- Remove every family and weight that is loaded but unused.

## 5. Details that separate good from finished

| Detail | Rule |
|---|---|
| Measure | 45 to 75 characters: `max-width: 60ch` on text containers (65ch for long reading). The verify engine checks body text at 1440 px |
| Line height | Body 1.4 to 1.6 (checked), headings 1.1 to 1.3, never below 1 |
| Numerals | `font-variant-numeric: tabular-nums` in tables, stats, prices, timers and anything that updates |
| Headings | `text-wrap: balance` so two-line headings break evenly |
| Paragraphs | `text-wrap: pretty` to avoid one-word last lines |
| Smallest text | 12 px minimum; 14 px for anything users must act on |
| Contrast | Body ≥ 4.5:1; use the text-muted token for secondary text and never go lighter |
| Emphasis | Weight or color. Underline is for links. No all caps paragraphs; all caps labels only at 12 px+ with 0.04 to 0.08em tracking |
| Truncation | One line: `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` with the full value in `title`; multi-line: `line-clamp` |
| Long words | `overflow-wrap: anywhere` on user content (names, emails, URLs) |
| Optical size | Large display text: tighten tracking as size grows; small labels: never negative tracking |

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| A size per component | 11 sizes on one screen; nothing looks like a level | Roles first, then sizes |
| 13 px body text | Tiring to read, fails on phones | 15 to 16 px body; 13 to 14 px only for meta |
| Light gray for hierarchy | Fails contrast and still reads flat | Weight and size first, muted color second |
| Google Fonts `<link>` with `display=swap` and no fallback tuning | Text reflows when the font lands | `next/font`, or a size-adjusted fallback, or `display=optional` |
| Three families for "personality" | Noise; verify fails type families | One UI family; one display family at most |
| Uppercase eyebrows everywhere | Shouty and slow to read | Sentence case meta in Small |

## Must pass before done

1. design.md lists the roles and the scale; no component uses a size outside it.
2. /ui-verify type checks pass on every route: families, sizes per screen, line height, line length.
3. Layout shift under 0.1 on slow 4G with fonts loading (verify's throttled pass, or /ui-layout-shift for a recording).

## Hand off

- /ui-layout-shift when the fonts still move text on a slow connection.
- /ui-color for the text and muted tokens.
- /ui-copy when the problem is the words, not the type.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
