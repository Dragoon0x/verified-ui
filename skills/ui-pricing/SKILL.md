---
name: ui-pricing
description: Build or fix a pricing page, plan comparison, upgrade screen or billing plan picker that makes the choice obvious and passes verification. Use when the user asks for pricing, plans, tiers, upgrade page, paywall, billing plans or a plan comparison table.
---

# ui-pricing

A pricing page removes doubt. The visitor should know which plan is theirs within 10 seconds and what they will pay on the next invoice. Generated pricing pages fail with three identical cards, `$29.99` style prices, features like "Advanced features", and "Choose" on every button.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **The real plans** from the billing config (Stripe products and prices, a plans file, the existing page) or the user: names, prices per period, currency, limits, features, trial terms. Never invent prices or limits. If missing, ask once for the plan table.
3. **Who each plan is for**, in one line each. If two plans have the same answer, one of them should not exist.
4. Tax and currency rules: prices with or without tax, which currencies, how annual billing is charged (upfront or monthly).

## 1. Structure

| # | Section | Rules |
|---|---|---|
| 1 | Header | H1 states what you pay for as a fact: "Pay per seat, cancel any time". One line under it with what every plan includes |
| 2 | Period toggle | Only if annual pricing exists. The saving in concrete terms ("2 months free" or "Save 17%"). Native radio group, 44 px tall |
| 3 | Plan cards | 2 to 4 plans with the same structure: name, who it is for, price and period, primary button, limits and features |
| 4 | Comparison table | Only when plans differ on more than 6 features. Sticky header row, rows grouped by category |
| 5 | FAQ | Billing objections: what counts as a seat, overages, refunds, switching plans, invoices, tax |
| 6 | Final CTA | For the most common plan, or Contact sales for enterprise |

## 2. Plan cards

- **Recommended plan:** one visual difference, the accent border plus a small "Most chosen" label. Not a bigger card, not a gradient, not a tilt.
- **Price typography:** the number is the largest text in the card; currency and period smaller, in text-muted, beside it. Tabular figures.
- **Whole units when they are whole:** `$9`, not `$9.00` or `$9.99`. Show cents only when the price has them.
- **Limits as numbers:** "30 invoices a month", "3 seats", "50 GB". Never "Generous limits" or "Basic features".
- **Inheritance:** "Everything in Starter, plus:" instead of repeating rows.
- **Buttons name the plan:** "Start with Growth", "Talk to sales". Filled on the recommended plan only.
- **Aligned anchors:** prices and buttons sit on the same line across cards, whatever the description length.

```css
.plans { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); }
.plan { display: grid; grid-template-rows: subgrid; grid-row: span 4; gap: 16px; }  /* name, price, button, features align */
.plan.recommended { border: 2px solid var(--color-accent); }
.price strong { font-size: var(--fs-title); font-variant-numeric: tabular-nums; }
```

## 3. The period toggle

A native radio group styled as a segmented control: keyboard and screen readers work for free.

```html
<fieldset class="period">
  <legend class="sr-only">Billing period</legend>
  <label><input type="radio" name="period" value="monthly" checked> Monthly</label>
  <label><input type="radio" name="period" value="yearly"> Yearly <span class="badge">2 months free</span></label>
</fieldset>
```

- Yearly prices show the yearly total and the exact per-month equivalent: "$290 a year ($24.17 per month)". Never round the monthly figure down.
- The math must be exact: `$29 × 12 = $348`; `$290` yearly saves `$58`, which is exactly 2 months. Compute, then write the label.
- Switching animates only the numbers (see /ui-number-motion): digits change in place, cards never resize.

## 4. Comparison table

- Sticky first row with plan names and their buttons.
- Rows grouped under category headings (Invoicing, Payments, Team, Security), each row a feature a buyer understands ("SAML SSO", not "Enterprise auth module").
- Cells: a check icon with the text "Included" for screen readers, a dash with "Not included", or the actual limit ("3", "Unlimited").
- On phones: one plan at a time with a plan switcher above the table, never a five-column table that only scrolls sideways.

## 5. Paywalls and upgrade screens

- Name what the user just tried to do and which plan unlocks it: "Approval rules are on Scale."
- Show the price difference from their current plan, not the full table.
- One primary action ("Upgrade to Scale") and a way back to what they were doing.

## 6. Copy

- Feature names a buyer understands, verbs where possible.
- No asterisks without a footnote on the same page that explains them.
- Taxes stated once near the prices: "Prices exclude VAT."

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Three identical cards | No plan is obviously right | One recommended plan, marked once |
| `$29.99/month` with an 800-weight 38 px price | Looks cheap and shouts | `$29` at the title size, period beside it |
| "Basic / Advanced / Everything" features | Nothing to compare | Limits as numbers |
| A toggle built from two divs | No keyboard, no state for screen readers | Native radios |
| Annual savings rounded up | Breaks trust on the invoice | Exact math |
| `repeat(3, 1fr)` on phones | Three squeezed cards | Fluid grid, recommended plan first |

## Must pass before done

1. /ui-verify passes on the pricing route at all widths.
2. Judge hierarchy ≥ 4: the recommended plan is identifiable at a glance and prices are the strongest element in each card.
3. Every price, limit and saving matches the source the user gave; the annual math is computed.

## Hand off

- /ui-number-motion for the period switch.
- /ui-tables for a long comparison table.
- /ui-copy for plan descriptions and FAQ.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
