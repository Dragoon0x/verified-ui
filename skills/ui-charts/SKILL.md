---
name: ui-charts
description: Build clear, accessible data visualizations by choosing the right chart, labeling directly, using semantic color and adding precise tooltips and states. Use when the user asks for a chart, graph, data visualization, analytics charts, sparkline, bar chart, line chart, or says charts are hard to read or look generic.
---

# ui-charts

A chart answers one question. Pick the form that answers it fastest, then remove everything that does not help. Generated charts fail with a rainbow palette, a legend far from the lines it explains, gridlines in both directions, a 3D pie, and a fixed 600 px canvas that overflows phones.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **The question each chart answers,** in one sentence: "Is revenue growing this quarter?" Write it as a code comment above the chart.
3. **The data:** shape, units, range, update frequency, missing points.
4. **The chart library** in use (Recharts, Visx, Chart.js, ECharts, D3, Tremor). Work with it; style it with the tokens.

## 1. Choose the form

| Question | Chart |
|---|---|
| How does a value change over time? | Line (area only for one cumulative total) |
| How do categories compare? | Horizontal bar, sorted by value |
| Share of a whole, 2 or 3 parts | One stacked bar, or a donut with the total in the center |
| How is a value distributed? | Histogram |
| How do two measures relate? | Scatter |
| One number and its trend | Big number plus sparkline |
| Change between two points | Slope chart, or a bar with the delta labelled |

Never: 3D, pies with 4+ slices, dual y-axes, more than 4 lines on one chart.

## 2. Encoding

| Element | Rule |
|---|---|
| Color | The primary series in the accent; comparisons in neutrals; semantic colors only for meaning (loss, gain), never decoration |
| Labels | Label lines at their ends instead of a legend when there are 4 or fewer series |
| Axes | Muted text at the small size; bar axes start at zero; round ticks (0, 25, 50, 75, 100); 4 to 6 ticks |
| Grid | Horizontal lines only, in the border color, 1 px |
| Numbers | Units and thousands separators; abbreviate above 10,000 (`$12.4k`); tabular figures |
| Frame | No chart border or background; the card around it is enough |

Series colors must hold 3:1 against the background and against each other where they touch. Check them in dark mode too.

## 3. Pattern

```tsx
// Question: Is monthly revenue growing this quarter?
<figure className="chart" aria-labelledby="rev-title rev-summary">
  <figcaption>
    <h3 id="rev-title">Revenue</h3>
    <p id="rev-summary" className="muted">Up 12% since September, highest on 28 November.</p>
  </figcaption>
  <ResponsiveContainer width="100%" height={240}>
    <LineChart data={data} margin={{ top: 8, right: 48, bottom: 0, left: 0 }} accessibilityLayer>
      <CartesianGrid vertical={false} stroke="var(--color-border)" />
      <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
      <YAxis tickFormatter={money} width={48} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
      <Tooltip content={<ChartTooltip format={money} />} cursor={{ stroke: 'var(--color-border-strong)' }} />
      <Line dataKey="revenue" stroke="var(--color-accent)" strokeWidth={2} dot={false} isAnimationActive={!reducedMotion} />
    </LineChart>
  </ResponsiveContainer>
  <details><summary>View data</summary><table>…</table></details>
</figure>
```

- Responsive width, fixed height, so the chart never overflows and the layout does not shift when it renders.
- The summary sentence states the takeaway; it doubles as the accessible description.

## 4. Interaction

- A tooltip on hover and keyboard focus: date or category, the exact value, and the delta. A vertical guide line follows the pointer on time series.
- Keyboard: the chart takes focus, arrow keys move between points, and the focused value is announced.
- Range controls (7 days, 30 days, 90 days) as a segmented control above the chart; the range is in the URL.
- Animate on first reveal and on data updates only, never on hover; disable under reduced motion.

## 5. Accessibility

- A figure with a title and a one-sentence takeaway, plus the data as a table behind View data.
- Color is never the only way to tell series apart: direct labels, line styles or markers.
- Tooltips are readable at 200 percent zoom and do not cover the point they describe.

## 6. States

| State | Treatment |
|---|---|
| Loading | A skeleton at the exact chart size |
| Empty | "No orders in this period" with the range control still available |
| Partial | Missing data as a gap or dashed segment, never interpolated silently |
| Error | Message and Retry inside the chart area |

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Rainbow series colors | Nothing stands out; fails color blindness | Accent plus neutrals |
| Legend at the bottom | Eyes travel back and forth | Direct labels |
| `width={600}` | Overflows phones | Responsive container |
| Y-axis starting at 950 on bars | Exaggerates differences | Bars start at zero |
| Tooltip on hover only | Keyboard and touch users get nothing | Focus and tap support |
| Animation on every hover | Distracting, slows reading | Reveal and updates only |

## Must pass before done

1. Every chart has its question in a comment and the form from the table.
2. Keyboard and screen readers can read the values (focus, announce, data table).
3. /ui-verify passes on chart routes, including the loading and empty states.

## Hand off

- /ui-dashboard for the page around the charts.
- /ui-number-motion for headline figures.
- /ui-dark-mode for series colors in the dark theme.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
