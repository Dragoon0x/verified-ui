---
name: ui-dashboard
description: Build or fix an app dashboard, analytics view, admin overview or metrics home that answers one primary question at a glance with real KPIs, honest deltas, the right chart and every loading, empty and error state, and passes verification. Use when the user asks for a dashboard, overview, analytics page, admin home, KPI view, KPI cards, reports page or metrics screen, or says the dashboard is cluttered or confusing.
---

# ui-dashboard

A dashboard is a question answered in five seconds. Find the question first, then design the answer. Generated dashboards fail by showing every number the database has, in cards that all look the same, with green arrows for things that got worse.

## Gather first

1. Read `design.md`. Missing → run /ui-profile. Prefer `dense-data` or `precise-saas` density.
2. **Find the data.** Read the API routes, database schema, types or seed data. List the real fields and their types. Never invent metrics the data cannot produce.
3. **Write the questions.** One primary question this screen answers ("Is revenue on track this month?") and at most three secondary ones ("Who is late paying?", "Are payouts on time?").
4. **Who looks, and how often.** A founder checking daily needs trend and exceptions; an operator working all day needs the queue of things to act on.
5. The chart library already in the project. If none: Recharts for React, or plain SVG for one or two charts.

## 1. Layout

| Zone | Content | Rules |
|---|---|---|
| Header | Title, date range, one primary action | The range defaults to the most useful period and names the comparison ("vs February") |
| KPI row | 3 to 5 metrics answering the primary question | Label, value, delta with direction, color and words; optional sparkline |
| Main chart | The trend behind the most important KPI | Full width or two thirds; line for change over time, bar for comparing categories |
| Detail | The records behind the numbers | A table following /ui-tables |
| Side panel (optional) | Alerts, recent activity, tasks | Only if the data exists |

Grid: 12 columns at 1440 px, KPI cards span 3 (four cards) or 4 (three cards). At 768: two KPIs per row. At 375: one per row, or a 2 × 2 grid when values are short.

```css
.kpis { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }
.kpi strong { display: block; font-size: var(--fs-title); font-variant-numeric: tabular-nums; }
```

## 2. Numbers

```ts
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const pct = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
// 48210 → "$48,210"   1234567 → "1.2M"   0.124 → "+12.4%"
```

- `font-variant-numeric: tabular-nums` on every value, delta and table number.
- Abbreviate above 10,000 in cards (12.4K, 3.1M) with the exact value in `title` or a tooltip; tables show exact values.
- One precision per metric: money in whole units in cards, cents in tables; percentages to one decimal.
- Use the user's locale for separators and currency, from the app's settings.

## 3. Deltas that tell the truth

A delta has a direction (up or down) and a meaning (good or bad). They are not the same thing.

```ts
type Delta = { value: number; goodWhen: 'up' | 'down' };
const tone = ({ value, goodWhen }: Delta) => value === 0 ? 'neutral' : (value > 0) === (goodWhen === 'up') ? 'good' : 'bad';
// revenue +12% → good;  overdue invoices −2 → good;  days to get paid +0.5 → bad
```

- Show an arrow for direction, color for meaning, and words for both: "12% vs February", "2 fewer than last week".
- Color alone fails accessibility; the words carry the meaning.
- Small samples: show "Not enough data yet" instead of +400%.

## 4. Charts

- One chart per job: line for trends, bar for categories, a single number for a single number. No pie with more than 3 slices, no 3D, no dual axes.
- At most 4 series; label lines at their ends instead of a legend.
- Axis labels in text-muted at the smallest type step; horizontal gridlines only, in the border color.
- The accent color for the series that matters, neutrals for comparison.
- Tooltips on hover and keyboard focus with the exact value and date. Details in /ui-charts.

## 5. States (all required)

| State | Treatment |
|---|---|
| Loading | Skeletons at the exact size of each KPI card and chart: no layout shift when data lands |
| Empty (new account) | What will appear here and the one action that creates data |
| Partial (a source missing) | Show what exists; flag what is missing inline |
| Error | Per widget, with Retry. One failed widget never blanks the page |
| Stale | "Updated 09:41" in the header; a refresh control when data is not live |

```tsx
<ErrorBoundary fallback={<WidgetError title="Revenue" onRetry={refetch} />}>
  <Suspense fallback={<KpiSkeleton />}><RevenueKpi range={range} /></Suspense>
</ErrorBoundary>
```

## 6. Procedure

1. Questions and fields first; sketch zones on paper or in a comment.
2. Build the KPI row with real formatting and delta logic.
3. Add the main chart, then the detail table.
4. Build every state, then load the page on slow 4G to see the skeletons hold their size.
5. /ui-verify at all widths; /ui-stress with huge and zero values.

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Twelve KPI cards | No answer in five seconds | 3 to 5 that answer the primary question |
| Green for every increase | Rising churn shown as good news | `goodWhen` per metric |
| `$48210.5` and `11.333` | Hard to read, looks broken | Formatters with one precision per metric |
| Spinner over the whole page | Layout jumps and nothing is readable | Per-widget skeletons at final size |
| Labels in 11 px uppercase gray | Fails contrast, slow to read | 14 px sentence case text-muted |
| Charts without numbers | People estimate from bar heights | Direct labels or a tooltip with exact values |

## Must pass before done

1. /ui-verify passes, including layout shift under 0.1 while data loads on slow 4G.
2. Judge density score ≥ 4 at 1440 and 375 px.
3. Every number on screen traces to a real field; every delta has a `goodWhen`.

## Hand off

- /ui-charts for the main chart, /ui-tables for the detail.
- /ui-number-motion when values update live.
- /ui-empty-states for the new-account state.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
