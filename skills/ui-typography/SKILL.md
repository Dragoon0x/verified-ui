---
name: ui-typography
description: Set up or fix the type system including families, scale, weights, line height, measure, numerals and font loading so every screen reads clearly and passes the type checks. Use when the user asks about fonts, typography, type scale, headings, text looks off, too many font sizes, font loading flash, or the verify report fails type checks.
---

# ui-typography

Type is most of the interface. Fewer sizes, clearer roles, faster loading.

## 1. Roles before sizes

Define these roles and nothing else. Every text element on every screen maps to one.

| Role | Typical size (px) | Weight | Line height | Tracking |
|---|---|---|---|---|
| Display (marketing H1 only) | 40 to 64 | 600 to 700 | 1.05 to 1.15 | −0.02 to −0.035em |
| Title (page H1) | 24 to 32 | 600 | 1.2 | −0.01 to −0.02em |
| Heading (section H2/H3) | 18 to 22 | 600 | 1.3 | −0.01em |
| Body | 15 to 17 | 400 | 1.5 | 0 |
| Small (meta, helper) | 13 to 14 | 400 | 1.45 | 0 |
| Label (buttons, inputs, table headers) | 13 to 14 | 500 | 1.2 | 0 |
| Code | 13 to 14 | 400 | 1.5 | 0 |

Six sizes in total is the target, and no screen may use more than six (the verify engine enforces it). Write the chosen scale into design.md `typeScale`.

## 2. Families

- One family for UI and content is enough. Add a second only for display or editorial contrast.
- One monospace for code, keys and data.
- Choose by job: geometric or grotesque sans for product UI, a serif or expressive sans for editorial display.
- Check the family has the weights you use, tabular figures, and the scripts your users need.

## 3. Loading without shift

- Next.js: `next/font` (self-hosted, size-adjusted fallback automatic).
- Otherwise: self-host WOFF2, `font-display: swap` plus a fallback with `size-adjust`, `ascent-override` and `descent-override` tuned to the web font (use a fallback metrics generator), preload the 1 or 2 files used above the fold.
- Subset to the scripts you need. Use variable fonts when you use 3 or more weights.

## 4. Details

| Detail | Rule |
|---|---|
| Measure | 45 to 75 characters: `max-width: 60ch` on text containers |
| Numerals | `tabular-nums` in tables, stats, prices, timers |
| Headings | `text-wrap: balance` |
| Body | `text-wrap: pretty` where supported |
| Smallest text | 12 px minimum, 13 px for anything users must act on |
| Contrast | Body text ≥ 4.5:1, use the textMuted token for secondary text, never lighter |
| Emphasis | Weight or color, not underline (reserved for links) or all caps paragraphs |
| Truncation | One-line truncation with ellipsis and full text in a tooltip or title; multi-line with `line-clamp` |

## 5. Apply

Create the scale as tokens (Tailwind `@theme` `--text-*` with paired line heights, or CSS variables), replace every ad hoc size in the codebase with a role, and remove unused families and weights from the font loading.

## Done when

1. design.md lists the roles and scale; no component uses a size outside it.
2. /ui-verify type checks PASS on every route (families, sizes, line height, line length).
3. CLS under 0.1 with fonts loading on a throttled connection.
