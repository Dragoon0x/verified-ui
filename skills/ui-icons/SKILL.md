---
name: ui-icons
description: Standardize icons on one set with consistent size, stroke, alignment, labels and usage, and remove emoji used as icons. Use when the user asks about icons, icon set, mixed icons, icon sizes, icon buttons, emoji icons, or the verify report flags emoji used as icons.
---

# ui-icons

One icon set, one stroke weight, sizes tied to text, and a label for every icon that acts.

## 1. One set

Use the set already in the project (design.md `stack.icons`). If none: Lucide for general UI, Phosphor when multiple weights are needed. Remove other sets, inline SVGs that duplicate set icons, and emoji standing in for icons.

## 2. Size and stroke

| Context | Icon size | Stroke |
|---|---|---|
| Inline with 13 to 14 px text | 14 to 16 px | 1.5 |
| Inline with 15 to 17 px text | 16 to 20 px | 1.5 to 1.75 |
| Icon buttons | 16 to 20 px icon in a 36 to 44 px button (44 on touch) | Same as above |
| Empty states, feature callouts | 24 to 32 px | Scale stroke so it looks the same weight |

One stroke width across the app. If the set scales stroke with size, set `absoluteStrokeWidth` (Lucide) so 16 px and 24 px icons match.

## 3. Alignment

- Icon and label in a flex row with `align-items: center` and 6 to 8 px gap.
- Optical alignment: icons with a lot of empty space (chevrons, plus) can shift 1 px; do it with a class, not per instance guesswork.
- Icons inherit `currentColor`. No icon colored differently from its label unless it carries status.

## 4. Meaning and labels

1. Icon-only buttons have `aria-label` and a tooltip.
2. Decorative icons next to text get `aria-hidden="true"`.
3. Use conventional meanings: trash for delete, pencil for edit, gear for settings, ellipsis for more. Never reuse one icon for two meanings in one app.
4. Status icons (check, warning, error) always paired with text.
5. Fewer icons is usually better: not every menu item and button needs one. Use icons where they speed recognition (nav, toolbars, status), not as decoration on every label.

## 5. Implementation

Create an `Icon` wrapper or use the set's components with shared defaults (size, stroke) in one place. Replace emoji found by the verify AI tells check with set icons or remove them.

## Done when

1. One icon import source in the codebase.
2. Verify AI tells check shows 0 emoji icons; accessibility check shows 0 unlabeled buttons.
3. Judge consistency score ≥ 4 on every screenshot.
