---
name: ui-color
description: Build or fix a color system with semantic tokens, accessible contrast, one accent, state colors and dark mode ready values, and remove raw color literals from components. Use when the user asks for a color palette, color system, brand colors, theme tokens, contrast fixes, colors look off or inconsistent, or the verify report fails contrast or raw color checks.
---

# ui-color

Color carries meaning. A product needs fewer colors than people expect: a background, two surfaces, a border, two text colors, one accent and four states. Name them by role, compute every pair that will touch, and keep every literal in one file.

## Gather first

1. design.md `colors` and `tokenFiles`. If missing, run /ui-profile.
2. The brand color, exactly (hex or OKLCH), and whether the brand has a second color. A second brand color belongs in illustration and marketing, not in controls.
3. Every color literal in the code: the verify source scan lists them (`raw-color` check), or `grep -rhoE "#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|oklch\([^)]*\)" src app components | sort | uniq -c | sort -rn`.
4. Whether a dark theme exists or is planned. Tokens chosen now must have a dark value; see /ui-dark-mode.
5. The component kit's variable names (shadcn uses `--background`, `--foreground`, `--primary`…). Map, do not duplicate.

## 1. Semantic tokens

Components use roles, never raw values or palette steps.

| Token | Role | Requirement |
|---|---|---|
| `bg` | Page background | |
| `surface` | Cards, panels, inputs | Visible against bg: about one lightness step |
| `surface-2` | Hover, selected rows, nested panels | One step from surface |
| `border` | Dividers | Visible; ≥ 3:1 against bg when it is the only edge of an input |
| `text` | Primary text | ≥ 7:1 on bg (target), never below 4.5:1 |
| `text-muted` | Secondary text | ≥ 4.5:1 on bg **and** on surface and surface-2 |
| `accent` | Primary actions, links, selection | ≥ 3:1 against bg as a UI element |
| `on-accent` | Text on accent | ≥ 4.5:1 on accent |
| `danger`, `success`, `warning`, `info` | States | Text versions ≥ 4.5:1 on bg; tints paired with full-strength text |
| `focus` | Focus ring | ≥ 3:1 against the colors next to it |

## 2. Build the palette

1. **Accent scale.** Generate 11 steps (50 to 950) in OKLCH so lightness steps are perceptually even: keep hue and chroma, vary L from about 0.97 down to 0.15. Lower chroma at the light and dark ends so steps do not go neon.
2. **Neutrals.** A gray tinted with the brand hue at very low chroma (0.005 to 0.02), so grays belong with the accent. Warm brands get warm grays.
3. **States.** One hue each for danger (around 25), success (around 150), warning (around 75), info (around 240) in OKLCH, each with a full-strength text step and a tint.
4. **Map tokens to steps**, then compute every pair in section 3. When a pair fails, move to the next step: never relax the rule.

```js
// even lightness steps in OKLCH; chroma tapers at the ends
const L = [0.97, 0.93, 0.86, 0.77, 0.67, 0.58, 0.5, 0.42, 0.34, 0.26, 0.18];
const scale = (hue, chroma) => L.map((l, i) => `oklch(${l} ${(chroma * (1 - Math.abs(i - 5) / 7)).toFixed(3)} ${hue})`);
// scale(255, 0.17) → accent 50…950 for a blue brand
```

## 3. Prove contrast

Compute, do not eyeball. Check every text token on every surface it can appear on:

```js
const lin = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const lum = hex => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
```

| Pair | Minimum |
|---|---|
| text on bg, surface, surface-2 | 4.5:1 (target 7:1) |
| text-muted on bg, surface, surface-2 | 4.5:1 |
| on-accent on accent (and accent hover) | 4.5:1 |
| danger, success, warning text on bg and on their tints | 4.5:1 |
| accent, border of inputs, focus ring against neighbors | 3:1 |
| Large text (24 px, or 18.66 px bold) | 3:1 |

Write the table with real ratios into the PR or design.md. The verify contrast check measures rendered text; the table covers states the page did not show.

## 4. Rules

1. **Never color alone.** Status pairs color with an icon, a word or a shape. Charts label series directly.
2. **One accent.** It marks the primary action and the current selection. If everything is accent, nothing is.
3. **Tints for state backgrounds** at about 8 to 12% strength, with full-strength color for the text or icon on them.
4. **No pure black on pure white** for long reading; the text token is near-black.
5. **No default gradients.** Violet-to-blue gradients are an AI tell (verify blocklist). Use a gradient only if the brand has one, never on text.
6. **Literals live in the token file only.** Components read variables or theme names.

## 5. Implement

Tailwind v4:

```css
@theme {
  --color-bg: oklch(0.99 0.002 90);
  --color-surface: oklch(1 0 0);
  --color-surface-2: oklch(0.955 0.004 90);
  --color-border: oklch(0.92 0.004 90);
  --color-text: oklch(0.22 0.01 90);
  --color-text-muted: oklch(0.45 0.01 90);
  --color-accent: oklch(0.55 0.17 255);
  --color-on-accent: oklch(1 0 0);
  --color-danger: oklch(0.55 0.2 25);
  --color-success: oklch(0.5 0.13 150);
}
```

Utilities like `bg-surface`, `text-text-muted` and `border-border` then exist. Tailwind v3: variables in `:root`, mapped in `theme.extend.colors`. shadcn: set its variables (`--background`, `--foreground`, `--muted-foreground`, `--primary`, `--primary-foreground`, `--destructive`, `--border`, `--ring`) to these tokens instead of adding parallel ones.

Replace every literal the source scan lists, then run /ui-profile `--force` so design.md reflects the system.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `text-gray-400` for secondary text | 2.5 to 3:1 on white | text-muted token, computed to 4.5:1 |
| Green `#22c55e` text for success | 2.3:1 on white | A darker success step for text, the bright one only for fills with dark text |
| Status badge = colored dot | Invisible to color-blind users, meaningless in grayscale | Dot plus word, or icon plus word |
| Naming tokens `blue-600` | Dark mode and rebrands break every name | Role names |
| Disabled = lighter color only | Fails contrast and looks enabled to some | `opacity` plus `cursor: not-allowed` plus the reason in text |
| Copying colors from a screenshot | Values drift; nobody can maintain them | Derive from the brand color with the scale |

## Must pass before done

1. Contrast table computed with real ratios; every pair passes.
2. /ui-verify contrast and raw-color checks pass on every route.
3. Every token has a dark value, or /ui-dark-mode is the next step.

## Hand off

- /ui-dark-mode for the second theme.
- /ui-charts for data colors.
- /ui-profile `--force` after the token file changes.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
