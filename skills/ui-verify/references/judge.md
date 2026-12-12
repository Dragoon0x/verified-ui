# Visual judge rubric

Score every screenshot on four dimensions, 1 to 5. A screen passes at 4 or higher on all four.

Look at the screenshot itself. The code is irrelevant here. Every score needs evidence that names a specific element.

## Hierarchy: can a stranger tell what matters in 3 seconds?

| Score | Anchor |
|---|---|
| 5 | One unmistakable focal point. Primary action is the strongest interactive element. Reading order matches importance. Secondary info is clearly quieter. |
| 4 | Clear focal point and primary action. One minor competition, such as a secondary button almost as loud as the primary. |
| 3 | Two or more elements compete for attention, or the primary action is not the most prominent control. |
| 2 | Everything has similar weight. The eye has nowhere to land. |
| 1 | The most prominent thing on screen is decoration or the wrong content. |

## Alignment: does everything sit on a shared structure?

| Score | Anchor |
|---|---|
| 5 | Every block shares a small set of left edges and a consistent grid. Baselines line up across columns. Nothing is optically off. |
| 4 | Shared grid, one or two small misalignments a designer would catch on close inspection. |
| 3 | Visible ragged edges: cards, text and media start at different x positions without reason. |
| 2 | Each section uses its own alignment logic. |
| 1 | No discernible structure. |

## Density: is the spacing right for this kind of product?

| Score | Anchor |
|---|---|
| 5 | Spacing rhythm is consistent. Related items are close, unrelated groups are clearly separated. Density fits the product (data tools tight, marketing pages generous). |
| 4 | Good rhythm with one area slightly cramped or slightly loose. |
| 3 | Uneven: some sections crammed, others floating. Grouping is unclear in places. |
| 2 | Uniformly cramped or uniformly empty, grouping lost. |
| 1 | Overlapping or colliding elements. |

## Consistency: does it look like one product made by one team?

| Score | Anchor |
|---|---|
| 5 | One radius family, one button system, one icon set and stroke weight, one shadow language, one voice in copy. States look related. |
| 4 | Consistent system with one stray variation. |
| 3 | Two button styles or two radius families or mixed icon sets doing the same job. |
| 2 | Components look sourced from different kits. |
| 1 | No system. |

## Automatic deductions

Cap the relevant dimension at 3 if you see any of these, even when the automated checks passed:
- Hierarchy: three or more equally loud buttons in one viewport.
- Alignment: centered body copy blocks longer than 3 lines.
- Density: a card grid where every card is the same icon, title, two-line text and nothing else (the generic feature grid).
- Consistency: emoji standing in for icons, or decorative gradients that appear in only one place.

## Evidence examples

Weak (rejected): "Looks good", "Clean design".
Strong: "Pricing toggle and three plan cards share the 1200px container edge; Pro card is the only one with a filled button and accent border".
