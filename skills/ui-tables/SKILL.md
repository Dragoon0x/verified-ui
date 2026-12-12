---
name: ui-tables
description: Build or fix data tables and record lists with sorting, filtering, selection, pagination, responsive behavior and every state, passing verification. Use when the user asks for a table, data grid, list view, records page, admin list, users list, orders list or says the table is hard to read or breaks on mobile.
---

# ui-tables

Tables are for scanning and comparing. Every decision serves finding one row fast.

## Gather first

1. Read `design.md`. Missing → run /ui-profile. Use the project's table component if one exists.
2. List columns from the data: field, type, typical length, sortable, filterable. Order columns by how often users look at them. The identifying column (name, ID) is first.

## Column rules

| Data | Alignment | Format |
|---|---|---|
| Text | Left | Truncate with ellipsis at the column width, full value in `title` or tooltip |
| Numbers, money | Right | Tabular numbers, fixed decimals per column, unit in the header |
| Dates | Left | Relative for under 7 days ("3h ago") with absolute in tooltip, absolute after |
| Status | Left | Badge with text, never color alone |
| Actions | Right | Overflow menu (⋯) for 3+ actions, labelled for screen readers |

- Header: `textMuted`, smallest type step, sticky when the table scrolls.
- Row height: 40 px compact, 48 px default, 56 px comfortable. Pick from design.md density.
- Separate rows with a 1 px `border` line or zebra `surface`, not both.
- Hover row highlight in `surface`. Clickable rows also need a keyboard path (focusable link in the first cell).

## Controls

- Sorting: click header, show the direction arrow on the active column only, `aria-sort` on the header.
- Search: above the table, debounced 250 ms, matches the visible columns.
- Filters: chips or a filter button that opens a panel. Active filters shown as removable chips with a "Clear all".
- Selection: checkbox column, header checkbox selects the page, a bulk action bar appears with the selected count.
- Pagination: show "1–50 of 1,284". Page size options 25, 50, 100. Use cursor pagination or infinite scroll only when the API supports it.

## Responsive (required)

- ≥ 1024 px: full table.
- 768 to 1023 px: hide low-priority columns, keep them reachable in a row detail.
- < 768 px: switch to a card list (identifier, 2 to 3 key fields, status, action) or a horizontally scrollable table inside an `overflow-x: auto` wrapper with the first column sticky. The page itself never overflows.

## States (all required)

| State | Treatment |
|---|---|
| Loading | Skeleton rows at the real row height, 8 to 10 rows |
| Empty (no records yet) | What this table will hold and the action that creates the first record |
| No results (filters) | Name the active filters and offer "Clear filters" |
| Error | Message with retry inside the table area, toolbar stays usable |

## Done when

1. /ui-verify PASS, including no overflow at 320 px.
2. Every state renders (check by forcing each in code or with mock data).
3. Keyboard: tab reaches sort headers, row actions and pagination in order.
