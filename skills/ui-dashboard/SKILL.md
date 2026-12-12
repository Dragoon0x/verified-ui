---
name: ui-dashboard
description: Build or fix an app dashboard, analytics view, admin overview or metrics home that answers the user's first question at a glance and passes verification. Use when the user asks for a dashboard, overview, analytics page, admin home, KPI view, reports page or metrics screen.
---

# ui-dashboard

A dashboard is a question answered in 5 seconds. Find the question first, then design the answer.

## Gather first

1. Read `design.md`. Missing → run /ui-profile. Prefer `dense-data` or `precise-saas` density.
2. Find the data. Read the API routes, database schema, types or mock data. List the real fields and their types. Never invent metrics the data cannot produce.
3. Write the 1 primary question this screen answers ("Is revenue on track this month?") and at most 3 secondary ones.

## Layout

| Zone | Content | Rules |
|---|---|---|
| Header | Page title, date range control, one primary action | Date range defaults to the most useful period, shows the comparison period |
| KPI row | 3 to 5 metrics answering the primary question | Each: label, value, delta vs previous period with direction and color, optional sparkline. Values use tabular numbers. |
| Main chart | The trend behind the most important KPI | Full width or 2/3 width. One chart type per job: line for trends over time, bar for comparing categories. No pie charts with more than 3 slices. No 3D. |
| Detail | Table or list of the records behind the numbers | Use /ui-tables rules |
| Side panel (optional) | Recent activity, alerts, tasks | Only if the data exists |

Grid: 12 columns at 1440, KPI cards span 3 each (4 cards) or 4 each (3 cards). At 768: 2 columns of KPIs. At 375: 1 column, KPIs as a horizontal scroll row or a 2×2 grid if values are short.

## Numbers

- `font-variant-numeric: tabular-nums` on every value, delta and table number.
- Format: thousands separators, currency symbol, units. Abbreviate above 10,000 (12.4k, 3.1M) and show the exact value in a tooltip or title.
- Deltas: arrow or sign plus color plus text. Color alone fails accessibility. Down is not always bad: churn going down is green.
- Align numbers right in tables, left labels.

## Charts

- Axis labels in `textMuted` at the smallest type step. Gridlines in `border`, horizontal only.
- Max 4 series per chart. Label series directly at the line end when possible instead of a legend.
- Tooltip on hover and focus shows exact value and date.
- Accent color for the primary series, neutrals for comparison series.
- Use the chart library already in the project. If none, use Recharts for React.

## States (all required)

| State | Treatment |
|---|---|
| Loading | Skeletons matching the exact size of KPI cards and chart, no layout shift when data lands |
| Empty (new account) | Explain what will appear and the one action that makes data appear |
| Partial (some sources missing) | Show what exists, flag what is missing inline |
| Error | Per-widget error with retry. One failed widget never blanks the whole page |

## Done when

1. /ui-verify PASS on the route, including CLS under 0.1 while data loads.
2. Judge density score ≥ 4 at 1440 and 375.
3. Every number on screen traces to a real field.
