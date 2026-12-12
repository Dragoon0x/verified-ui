---
name: ui-color
description: Build or fix a color system with semantic tokens, accessible contrast, one accent, state colors and dark mode ready values, and remove raw color literals from components. Use when the user asks for a color palette, color system, brand colors, theme tokens, contrast fixes, colors look off or inconsistent, or the verify report fails contrast or raw color checks.
---

# ui-color

Color carries meaning. Use few colors, name them by role, and prove they are readable.

## 1. Semantic tokens

Components use roles, never raw values or palette steps.

| Token | Role | Requirement |
|---|---|---|
| `bg` | Page background | |
| `surface` | Cards, panels, inputs | Visible against bg (1 step) |
| `surface-2` | Hover, selected rows, nested panels | 1 step from surface |
| `border` | Dividers, input borders | ≥ 3:1 against bg for input borders |
| `text` | Primary text | ≥ 7:1 on bg (target) |
| `text-muted` | Secondary text | ≥ 4.5:1 on bg and surface |
| `accent` | Primary actions, links, focus | ≥ 3:1 on bg as a UI element |
| `on-accent` | Text on accent | ≥ 4.5:1 on accent |
| `danger`, `success`, `warning`, `info` | States | Text versions ≥ 4.5:1 on bg; tinted backgrounds paired with matching text |
| `focus` | Focus ring | ≥ 3:1 against adjacent colors |

## 2. Build the palette

1. Start from the brand color. Generate a 11-step scale (50 to 950) in OKLCH so lightness steps are perceptually even: keep hue and chroma, vary L from about 0.97 to 0.15.
2. Neutrals: a tinted gray using the brand hue at very low chroma (0.005 to 0.02) so grays feel related.
3. Map tokens to steps. Check every pair in the table above with a contrast function; adjust steps, not the rule.
4. One accent. Secondary brand colors appear in illustration and marketing, not in UI controls.

## 3. Rules

1. State is never color alone: pair with icon, text or shape.
2. No pure black (#000) text on pure white for long reading; use text tokens.
3. Tinted state backgrounds at about 8 to 12 percent strength with the full-strength color for text or icon.
4. Gradients only if the brand has them, never violet-to-blue by default (verify blocklist).
5. Write the tokens in the token file only. Components reference variables or Tailwind theme names.

## 4. Implement

- Tailwind v4: `@theme { --color-bg: ...; }` so utilities like `bg-bg`, `text-text-muted` exist. Tailwind v3: extend `theme.colors` with CSS variables.
- shadcn: map to its variables (`--background`, `--foreground`, `--muted-foreground`, `--primary`, `--destructive`, `--border`, `--ring`).
- Replace raw literals found by the verify source scan with tokens.
- Run /ui-profile `--force` afterwards so design.md reflects the system.

## Done when

1. Contrast table computed and every pair passes.
2. /ui-verify contrast and raw-color checks PASS on every route.
3. Dark mode values exist for every token (or /ui-dark-mode is next).
