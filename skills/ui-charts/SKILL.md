---
name: ui-charts
description: Build clear, accessible data visualizations by choosing the right chart, labeling directly, using semantic color and adding precise tooltips and states. Use when the user asks for a chart, graph, data visualization, analytics charts, sparkline, bar chart, line chart, or says charts are hard to read or look generic.
---

# ui-charts

A chart answers one question. Pick the form that answers it fastest, then remove everything else.

## Choose the form

| Question | Chart |
|---|---|
| How does a value change over time? | Line (area only for a single cumulative total) |
| How do categories compare? | Horizontal bar, sorted by value |
| What is the share of a whole (2 or 3 parts)? | Single stacked bar or a donut with the value in the center |
| How is a value distributed? | Histogram |
| How do two measures relate? | Scatter |
| One number and its trend | Big number + sparkline |
| Change between two points | Slope chart or a bar with delta |

Never: 3D, pie with 4+ slices, dual y-axes, more than 4 lines on one chart.

## Encoding

- Primary series in the accent color; comparison series in neutrals. Semantic colors only for meaning (loss, gain).
- Label lines directly at their ends instead of a legend when there are 4 or fewer.
- Axes: muted text, smallest type step, start bar axes at zero, round tick values (0, 25, 50…), 4 to 6 ticks.
- Gridlines horizontal only, faint border color. No chart borders or backgrounds.
- Numbers formatted with units and thousands separators; abbreviate above 10,000.

## Interaction

- Tooltip on hover and keyboard focus: date or category, exact value, delta. Follows the pointer on the x axis with a vertical guide line.
- Focusable: the chart container takes focus, arrow keys move between points, values announced.
- Range controls (7d, 30d, 90d) as a segmented control above the chart.
- Animate on first reveal only and between data updates (/ui-number-motion), never on hover.

## Accessibility

- `role="img"` with an `aria-label` summarizing the takeaway ("Revenue up 12% this month, highest on Nov 28"), plus a data table available via a "View data" toggle.
- Color is never the only way to tell series apart: line style, direct labels or markers.

## States

Loading skeleton of the exact chart size, empty ("No orders in this period"), partial data marked with a dashed segment, error with retry inside the chart area.

## Done when

1. Every chart has a stated question in a code comment and the form from the table.
2. Keyboard and screen reader can read the values.
3. /ui-verify PASS on chart routes, including the loading and empty states.
