---
name: ui-tables
description: Build or fix data tables and record lists with sorting, filtering, selection, pagination, responsive behavior and every state, passing verification. Use when the user asks for a table, data grid, list view, records page, admin list, users list, orders list or says the table is hard to read or breaks on mobile.
---

# ui-tables

Tables are for scanning and comparing. Every decision serves finding one row fast and comparing it with its neighbors. Generated tables fail on the basics: a fixed 760 px width that breaks phones, a header row made of bold `<td>` cells, left-aligned money with mixed decimals, and status written as lowercase words.

## Gather first

1. Read `design.md`. Missing → run /ui-profile. Use the project's table component if one exists (TanStack Table, AG Grid, a shadcn data table).
2. **Columns from the data:** field, type, typical and maximum length, sortable, filterable, and how often people look at it. Order by importance; the identifying column (name, number, email) comes first.
3. **Row count and source:** a few dozen rows render client-side; thousands need server-side sorting, filtering and pagination, and virtualization above about 500 rendered rows.
4. **What people do with a row:** open it, edit inline, select for bulk actions, or just read. That decides click targets and controls.

## 1. Semantics

```html
<div class="table-wrap" role="region" aria-label="Invoices" tabindex="0">
  <table>
    <caption class="sr-only">Invoices, newest first</caption>
    <thead><tr>
      <th scope="col">Invoice</th><th scope="col">Customer</th>
      <th scope="col" aria-sort="descending"><button type="button">Issued <span aria-hidden="true">↓</span></button></th>
      <th scope="col" class="num">Amount</th><th scope="col">Status</th>
      <th scope="col"><span class="sr-only">Actions</span></th>
    </tr></thead>
    <tbody>…</tbody>
  </table>
</div>
```

- A real `<table>` with `<thead>`, `th scope="col"`, and a caption (visible or `sr-only`).
- The scroll wrapper is a focusable, labelled region so keyboard users can scroll it.
- Sortable headers contain a `<button>`; the active column has `aria-sort`.

## 2. Column rules

| Data | Alignment | Format |
|---|---|---|
| Text | Left | Truncate at the column width with the full value in `title` or a tooltip |
| Numbers, money | Right | `tabular-nums`, one precision per column, unit or currency in the header or every cell consistently |
| Dates | Left | "3h ago" under 7 days with the absolute date in `title`; "1 Mar 2024" after; never ISO in UI |
| Status | Left | Badge with a word and color, never color alone |
| Actions | Right | One visible primary action, the rest in a labelled overflow menu ("More actions for INV-1042") |

- Header text in text-muted at the small size, sentence case; sticky when the table scrolls vertically.
- Row height from design.md density: 40 px compact, 48 px default, 56 px comfortable.
- Rows separated by a 1 px border or zebra surface, not both.
- Hover highlight with surface-2. A clickable row also needs a keyboard path: a real link in the first cell, with the row click as a shortcut.

## 3. Controls

| Control | Rules |
|---|---|
| Sort | Click the header button; arrow on the active column only; third click returns to default order |
| Search | Above the table, debounced 250 ms, matches visible columns, shows the result count |
| Filters | A filter button opening a panel, or chips for 2 to 4 common filters; active filters as removable chips with Clear all |
| Selection | Checkbox column; the header checkbox selects the page and offers "Select all 1,284"; a bulk bar shows the count and actions |
| Pagination | "1–50 of 1,284", page sizes 25, 50, 100; cursor pagination or infinite scroll only when the API supports it |
| Column visibility | Only for tables with 8+ columns; remembered per user |

Filters, sort and page live in the URL (`?status=overdue&sort=-issued&page=2`) so views can be shared and survive refresh.

## 4. Responsive (required)

| Width | Behavior |
|---|---|
| 1024 px and up | The full table |
| 768 to 1023 px | Hide low-priority columns; they stay reachable in the row detail |
| Under 768 px | A card list (identifier, 2 or 3 key fields, status, one action), or the table inside the scroll region with the first column sticky |

The page itself never scrolls sideways; only the region does (verify overflow check at 320 px).

```css
.table-wrap { overflow-x: auto; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
.table-wrap th:first-child, .table-wrap td:first-child { position: sticky; left: 0; background: var(--color-surface); }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
```

## 5. States (all required)

| State | Treatment |
|---|---|
| Loading | Skeleton rows at the real row height, as many as the page size up to 10 |
| Empty | What this table will hold and the action that creates the first record |
| No results | Name the active filters and offer Clear filters |
| Error | A message with Retry inside the table area; the toolbar stays usable |
| Updating | Keep rows visible with a subtle progress line; never blank the table on refetch |

## 6. Large data

- Server-side sort, filter and paginate when rows exceed a few hundred.
- Virtualize (TanStack Virtual) above about 500 rendered rows; keep row heights fixed so scroll position is stable.
- Keep the header and column widths stable while data loads to avoid layout shift.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| `table { width: 760px }` | The whole page scrolls sideways on phones | Scroll region or card list |
| Bold first-row `<td>` as header | No header semantics; screen readers cannot announce columns | `<thead>` with `th scope="col"` |
| `$1240`, `$860.5`, `$12500` left aligned | Impossible to compare | Right-aligned, tabular, fixed decimals |
| Status as colored text only | Fails contrast and color blindness | Badge with word |
| Row-click only navigation | Keyboard users cannot open rows | A link in the first cell |
| Spinner replacing rows on refetch | The table jumps and loses context | Keep rows, show progress |

## Must pass before done

1. /ui-verify passes, including no overflow at 320 px and a keyboard-reachable scroll region.
2. Every state renders (force each with mock data or a query flag).
3. Keyboard: Tab reaches sort buttons, row links, row actions and pagination in order.
4. /ui-stress with long names, huge amounts and 1,000 rows.

## Hand off

- /ui-search for search and filters, /ui-empty-states for empty and no-results.
- /ui-list-motion for rows that are added, removed or reordered.
- /ui-stress for real-world content.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
