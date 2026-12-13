---
name: ui-layout
description: Fix grids, spacing, alignment and responsive layout so screens share a structure, sit on the spacing scale and hold up from 320 px to wide desktop. Use when the user says spacing is off, things do not line up, layout breaks on mobile, inconsistent padding, needs a grid system, responsive issues, or the verify report fails spacing or overflow.
---

# ui-layout

Alignment is the cheapest way to look designed, and overflow is the cheapest way to look broken. This skill gives every screen the same skeleton: one container, a short spacing scale assigned by relationship, a few shared left edges, and tracks that cannot be pushed wider than the phone.

## Gather first

1. design.md `spacing`, `containerMax` and `density`. If missing, run /ui-profile.
2. The verify report: the spacing check lists every off-scale value with its element; the overflow check lists what is wider than 320 px.
3. The page types in the product: marketing (centered, wide sections), app (sidebar plus main), document (single text column), dashboard (dense grids). Each gets one layout recipe below.
4. The widest content each screen must hold: tables, code, long names, images. That decides where scroll containers go.

## 1. Structure

| Decision | Default |
|---|---|
| Container | Max width from design.md `containerMax` (1120 to 1440 px), centered, side padding 16 px under 640, 24 px to 1024, 32 px above |
| Columns | 4 on phones, 8 on tablets, 12 on desktop; gutter 16 or 24 px |
| Breakpoints | 640, 768, 1024, 1280 (Tailwind's) unless the project defines others |
| Text columns | `max-width: 60ch` inside any column |
| App shell | Sidebar 240 to 280 px from 1024 up, main `minmax(0, 1fr)`; a top bar or tab bar below 1024 |
| Content width in app main | Forms and settings 640 to 720 px; tables and dashboards full width |

## 2. Spacing by relationship

Use only scale steps. Choose the step by how related two things are, never by eye:

| Relationship | Space |
|---|---|
| Icon to its label, label to its input | 4 to 8 px |
| Items in a group: form fields, list rows, chips | 8 to 16 px |
| Groups inside a section | 24 to 32 px |
| Sections on a page | 48 to 96 px (marketing), 32 to 48 px (app) |
| Card padding | 16 px compact, 24 px default, 32 px feature cards |
| Page top padding below the header | 24 to 48 px |

Closer means related. If a heading sits as far from its own content as from the section above, the grouping is lost: tighten below, loosen above.

Spacing lives on the parent, not the children: `gap` on flex and grid, a `stack` utility for vertical rhythm. Margins on components leak into every context they are used in.

```css
.stack { display: grid; gap: var(--space-4); }       /* 16 px between children */
.stack > * { min-width: 0; }                          /* let children shrink */
.cluster { display: flex; flex-wrap: wrap; gap: var(--space-2); align-items: center; }
h1, h2, h3, p, ul, figure { margin: 0; }              /* browser margins are off-scale */
```

## 3. Alignment rules

1. Every block starts at one of a few left edges: the container edge and the column lines. Count the edges on a screenshot; more than three or four means drift.
2. Text inside cards aligns with text outside them when they stack: the same inner padding everywhere.
3. Icons center on the first line's cap height, not the line box: `align-items: center` on a single-line row, `align-items: flex-start` plus a small top offset on multi-line rows.
4. Buttons in a row share a height. Cards in a row share heights, and their internal anchors (price, button) align across cards: `display: grid; grid-template-rows: subgrid` or a flex column with the button pushed down by `margin-top: auto`.
5. Numbers right-aligned in tables, labels left. Currency symbols line up with `tabular-nums`.

## 4. Responsive without overflow

The overflow check fails when anything makes a 320 px page scroll sideways. The usual causes and their fixes:

| Cause | Fix |
|---|---|
| Fixed widths (`width: 520px`) | `max-width: 520px; width: 100%` |
| Grid tracks `1fr` holding long content | `minmax(0, 1fr)`; flex children `min-width: 0` |
| Grid or flex children with a scroll container inside | `min-width: 0` on the child, or the scroller grows the track |
| Long words, URLs, emails | `overflow-wrap: anywhere` on user content |
| Tables | Inside a scroll region: `overflow-x: auto`, `role="region"`, `aria-label`, `tabindex="0"` |
| `repeat(3, 1fr)` cards | `repeat(auto-fit, minmax(min(100%, 240px), 1fr))` |
| Images and video | `max-width: 100%; height: auto` with width and height attributes |
| `100vw` widths | `100%`: `100vw` includes the scrollbar |

```css
.cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
.shell { display: grid; grid-template-columns: 1fr; }
@media (min-width: 1024px) { .shell { grid-template-columns: 260px minmax(0, 1fr); } }
```

Design 375 first, then add columns as space allows. Hide nothing important on phones; reorganize it into tabs, accordions or sheets. Components that appear in different widths (a card in a sidebar and in main) use container queries: `container-type: inline-size` on the wrapper, `@container (min-width: 480px)` on the component.

## 5. Procedure

1. Fix every finding from the verify spacing and overflow checks; they name exact elements and values.
2. Walk each screen at 320, 375, 768, 1024 and 1440 px. At each width, find the left edges and remove strays.
3. Replace component margins with parent gaps. Reset browser margins on headings and paragraphs.
4. Re-run /ui-verify. The judge's alignment score must reach 4 on every screenshot.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `margin-top` on every component | Spacing changes with context and doubles up | `gap` on the parent |
| 13, 18, 22 px "because it looked right" | Off-scale values stack into visible drift | Nearest scale step; adjust the relationship instead |
| Centering everything | No shared left edge; hard to scan | Left-align content; center only short hero blocks |
| Equal padding inside and between cards | Cards blend into one surface | More space between groups than inside them |
| `overflow-x: hidden` on body to hide overflow | Hides the bug and clips focus rings and shadows | Fix the element that is too wide |
| Desktop-first CSS | Phones get leftovers | Base styles for 375, `min-width` queries up |

## Must pass before done

1. /ui-verify spacing and overflow checks pass on every route.
2. Judge alignment score ≥ 4 on every screenshot.
3. No component sets its own outer margin; groups are spaced by their parent.

## Hand off

- /ui-typography when hierarchy, not spacing, is the problem.
- /ui-stress to check the layout with long names, huge numbers and empty fields.
- /ui-tables for wide data.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
