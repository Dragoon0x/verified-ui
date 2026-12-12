---
name: ui-pricing
description: Build or fix a pricing page, plan comparison, upgrade screen or billing plan picker that makes the choice obvious and passes verification. Use when the user asks for pricing, plans, tiers, upgrade page, paywall, billing plans or a plan comparison table.
---

# ui-pricing

A pricing page removes doubt. The visitor should know which plan is theirs within 10 seconds.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. Get the real plans from the user or the billing config (Stripe products, a config file, existing page): names, prices, billing periods, limits, features. Never invent prices or limits. Missing → ask once for the plan table.

## Structure

| # | Section | Rules |
|---|---|---|
| 1 | Header | H1 states what you pay for ("Simple pricing for teams of any size" is filler; "Pay per seat, cancel anytime" is a fact). One line under it. |
| 2 | Period toggle | Only if annual pricing exists. Show the saving in concrete terms ("2 months free" or "Save 17%"). Toggle is a segmented control, keyboard accessible, ≥ 44 px tall. |
| 3 | Plan cards | 2 to 4 plans. Same structure in every card: name, who it is for (one line), price with period, primary button, feature list. |
| 4 | Comparison table | Only if plans differ on more than 6 features. Sticky header row with plan names. Group rows by category. |
| 5 | FAQ | Billing objections: what counts as a seat, overages, refunds, switching plans, invoices, tax. |
| 6 | Final CTA | For the most common plan, or contact sales for enterprise. |

## Plan card rules

- Recommended plan: one visual difference only, such as the accent border plus a small "Most popular" label. Not a different size, not a gradient.
- Price typography: the number is the largest text in the card, currency and period smaller and in `textMuted`.
- Feature lists: start each plan with "Everything in <previous plan>, plus:" to avoid repeating rows.
- Limits as numbers: "10 projects", "50 GB". Never "Generous limits".
- Primary button on the recommended plan is filled. Other plans use the secondary style. Enterprise says "Contact sales".
- Cards in a row align their buttons on one baseline. Put the button above the feature list, or pin it to the card bottom with equal heights.

## Mobile

Cards stack in order of popularity, recommended first. Comparison table becomes one plan at a time with a plan switcher, never a horizontally scrolling 5-column table as the only option.

## Copy

- Feature names a buyer understands. "SAML SSO", not "Enterprise auth module".
- No asterisks without a footnote that explains them on the same page.

## Done when

1. /ui-verify PASS on the pricing route at all widths.
2. Judge hierarchy ≥ 4: the recommended plan is identifiable at a glance, prices are the strongest elements in each card.
3. Every price and limit matches the source the user gave.
