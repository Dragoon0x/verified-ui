---
name: ui-layout
description: Fix grids, spacing, alignment and responsive layout so screens share a structure, sit on the spacing scale and hold up from 320 px to wide desktop. Use when the user says spacing is off, things do not line up, layout breaks on mobile, inconsistent padding, needs a grid system, responsive issues, or the verify report fails spacing or overflow.
---

# ui-layout

Alignment is the cheapest way to look designed. Pick a structure and make everything obey it.

## 1. Structure

| Decision | Default |
|---|---|
| Container | Max width from design.md `containerMax` (1120 to 1440), centered, side padding 16 px mobile, 24 px tablet, 32 px desktop |
| Grid | 4 columns mobile, 8 tablet, 12 desktop, gutter 16 or 24 px |
| Breakpoints | 640, 768, 1024, 1280 (match Tailwind unless the project differs) |
| Text columns | Max 60ch inside any column |
| Sidebar layouts | Sidebar fixed 240 to 280 px at 1024 and up, main `minmax(0, 1fr)` |

## 2. Spacing rhythm

Use the spacing scale only. Assign by relationship, not by eye:

| Relationship | Space |
|---|---|
| Label to its input, icon to its text | 4 to 8 px |
| Items in a group (form fields, list rows) | 12 to 16 px |
| Groups within a section | 24 to 32 px |
| Sections on a page | 48 to 96 px |
| Card padding | 16 px compact, 24 px default |

Closer means related. If two things look equally far from everything, the grouping is lost.

## 3. Alignment rules

1. Every block on a page starts at one of a small set of left edges (container edge, column lines).
2. Text inside cards aligns with text outside cards when they stack: use consistent inner padding.
3. Icons align to the text's cap height or center line, not to the line box.
4. Buttons in a row share a height. Cards in a row share heights and align internal elements (prices, buttons) across cards.
5. Numbers align right in tables, labels left.

## 4. Responsive behavior

- Design the 375 px layout first, then add columns as space allows.
- Use `minmax(0, 1fr)` grid tracks and `min-width: 0` on flex children so long content cannot force overflow.
- Wrap rows (`flex-wrap`) for button groups and chips.
- Hide nothing important on mobile; reorganize it (tabs, accordions, sheets).
- Container queries for components that live in different widths (cards in sidebar vs main).

## 5. Apply

Fix the findings from the verify spacing and overflow checks first (they list exact elements and values), then walk each screen at 320, 375, 768, 1024, 1440 and fix edges that do not align.

## Done when

1. /ui-verify spacing and overflow checks PASS on every route.
2. Judge alignment score ≥ 4 on every screenshot.
