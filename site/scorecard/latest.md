# Verified UI scorecard · docs site · light

Routes: 52 (every page and every skill page) · Widths: 375 / 768 / 1440 px · Color scheme: light · Source scan: on
Palette: warm-gray neutrals with one blue accent, every text step tuned to clear 4.5:1 on every fill it can sit on.

**Automated: 17/17 passed** on every route · Verdict: **PASS**

| Batch | Routes | Automated |
|---|---|---|
| 1 | 13 | 17/17 |
| 2 (re-run after the price spacing fix) | 13 | 17/17 |
| 3 | 13 | 17/17 |
| 4 | 13 | 17/17 |
| judge run | /#overview, /#ui-pricing, /#ui-verify | 17/17 |

## Visual judge

| Dimension | Average | Minimum to pass |
|---|---|---|
| hierarchy | 5 | 4 on every screen |
| alignment | 4.9 | 4 on every screen |
| density | 4 | 4 on every screen |
| consistency | 5 | 4 on every screen |

Judged screenshots: 9 (/#overview, /#ui-pricing, /#ui-verify at three widths). Every screen scored 4 or higher on every dimension.

What this pass caught: two theme-color meta tags hard-coded the page color in HTML and failed the raw color check, so the browser color now reads the --bg token at runtime. The judge also found a gap between the dollar sign and the price on the pricing demo; it was removed and that batch re-verified.
