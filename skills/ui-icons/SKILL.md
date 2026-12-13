---
name: ui-icons
description: Standardize icons on one set with consistent size, stroke, alignment, labels and usage, and remove emoji used as icons. Use when the user asks about icons, icon set, mixed icons, icon sizes, icon buttons, emoji icons, or the verify report flags emoji used as icons.
---

# ui-icons

One icon set, one stroke weight, sizes tied to the text beside them, and a name for every icon that does something. Mixed sets and emoji are the fastest way to make a product look assembled rather than designed, and unnamed icon buttons are the most common accessibility failure in generated UI.

## Gather first

1. design.md `stack.icons`: the set already in use (lucide-react, @phosphor-icons/react, @heroicons/react, @tabler/icons-react, @radix-ui/react-icons).
2. Every icon source in the code: `grep -rhoE "from ['\"](lucide-react|@phosphor-icons/react|@heroicons/react[^'\"]*|@tabler/icons-react|react-icons[^'\"]*|@radix-ui/react-icons)['\"]" src app components | sort | uniq -c`, plus inline `<svg>` blocks and emoji in markup.
3. The verify report: emoji used as icons (AI tells check) and unnamed buttons (accessibility check).
4. Where icons appear: navigation, toolbars, buttons, inputs, status, empty states, marketing features.

## 1. One set

Keep the set already in the project. If there is none: Lucide for general UI (consistent 24 px grid, 2 px stroke, large catalog), Phosphor when you need several weights. Remove other sets, inline SVGs that duplicate set icons, and emoji standing in for icons. Brand logos (GitHub, Slack) come from the brand's own SVG, not an icon set.

## 2. Size and stroke

| Context | Icon size | Stroke |
|---|---|---|
| Inline with 12 to 14 px text | 14 to 16 px | 1.5 |
| Inline with 15 to 17 px text | 16 to 20 px | 1.5 to 1.75 |
| Icon-only buttons | 16 to 20 px glyph in a 44 × 44 px target (36 px only for dense desktop toolbars with 44 px spacing) | Same |
| Navigation items | 20 px | Same |
| Empty states, feature callouts | 24 to 32 px | Scaled to look the same weight |

One stroke width across the app. Lucide scales stroke with size by default; set `absoluteStrokeWidth` so 16 and 24 px icons read as the same weight.

```tsx
// components/ui/icon.tsx: one place for defaults
import type { LucideIcon, LucideProps } from 'lucide-react';
export function Icon({ as: Glyph, size = 20, ...rest }: { as: LucideIcon } & LucideProps) {
  return <Glyph size={size} strokeWidth={1.75} absoluteStrokeWidth aria-hidden="true" focusable="false" {...rest} />;
}
```

## 3. Alignment

- Icon and label in a flex row: `display: inline-flex; align-items: center; gap: 8px` (6 px at 13 px text).
- Icons inherit `currentColor`. An icon is a different color from its label only when it carries status.
- Optical nudges (chevrons, plus, play) are done once in a class, never per instance.
- In multi-line rows, align the icon to the first line: `align-items: flex-start` with a 2 px top offset at 16 px text.

## 4. Names and meaning

1. **Icon-only buttons have an accessible name:** `aria-label="Delete invoice"`. Name the action and the object, not the glyph ("Close filters", not "X").
2. Add a tooltip on hover and focus for icon-only buttons on desktop; the tooltip repeats the name.
3. **Decorative icons** next to a visible label get `aria-hidden="true"`; the label is the name.
4. **Conventional meanings only:** trash = delete, pencil = edit, gear = settings, ellipsis = more, magnifier = search, plus = create. Never use one glyph for two meanings in one product.
5. **Status icons** (check, alert, clock) always sit next to a word. An icon alone is not a status.
6. **Use fewer icons.** Put them where they speed recognition: navigation, toolbars, status, file types. Not on every menu item, heading and button.

```tsx
<button type="button" className="icon-button" aria-label="Delete invoice INV-1042">
  <Icon as={Trash2} />
</button>
<a href="/invoices" className="nav-link"><Icon as={FileText} />Invoices</a>
```

## 5. Replace emoji

| Emoji in the UI | Replacement |
|---|---|
| 🚀 ⚡ ✨ in headings and features | Remove; specific words do the job |
| ✅ ❌ ⚠️ for status | Check, X circle, alert triangle icons next to a word |
| 🔍 in a search field | Search icon, `aria-hidden`, with a real label on the input |
| 🔔 👤 ⚙️ in navigation | Bell, user, settings icons with labels |
| 🎉 on success | A plain confirmation sentence |

Emoji are fine in user-generated content and in chat-like products where people expect them. Not as interface icons.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Two icon packages | Different grids, strokes and corner styles side by side | One set; replace the rest |
| Icon-only toolbar with no names | Screen readers announce "button" four times | `aria-label` on each, tooltip on desktop |
| 24 px icons in 32 px buttons | Too small to tap on phones | 44 × 44 px targets |
| An icon on every button | Noise; slows reading | Icons where they add recognition |
| Colored icons for decoration | Competes with status colors | `currentColor` |

## Must pass before done

1. One icon import source in the codebase (plus brand logos).
2. Verify AI tells check shows 0 emoji icons; accessibility check shows 0 unnamed buttons or links.
3. Tap targets ≥ 44 × 44 px at 375 px (verify tap check).
4. Judge consistency score ≥ 4 on every screenshot.

## Hand off

- /ui-a11y for the rest of the keyboard and screen reader pass.
- /ui-navigation when the icons live in navigation.
- /ui-copy for the labels next to the icons.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
