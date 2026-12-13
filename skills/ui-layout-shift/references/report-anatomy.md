# Reading the shift report

Every run writes `shift.md` (for you), `shift.json` (for tools), `report.html` (videos with the shifted boxes drawn) and, with `--compare`, `compare.md` and `compare.html`. This walks through a real run: a promo banner inserted 1.4 s after load on a 375 px phone with slow 4G and 4× CPU.

## shift.md

```md
# Layout shift report · before

Target: `tests/fixtures/shift/banner.html` · Network: slow-4g (150 ms RTT, 1600 kbps down) · CPU: 4× slower · Budget: CLS < 0.1

**Verdict: FAIL** · 0/1 pages within budget

| Page | Width | CLS | Shifts | Load | Video |
|---|---|---|---|---|---|
| / | 375 | 0.111 ✗ | 1 | 266 ms | before/home-375.mp4 |
```

| Part | Read it as |
|---|---|
| Target, Network, CPU | The conditions. A comparison is only valid when these match between runs |
| Verdict | PASS when every page and width is under the budget |
| CLS | The worst session window for that page and width (shifts under 1 s apart, windows up to 5 s, shifts within 500 ms of input excluded) |
| Shifts | How many individual shifts were recorded, including excluded ones |
| Load | Time to the load event under throttling: shifts after it usually come from scripts, fonts or lazy content |
| Video | The recording; the report.html player seeks to each shift |

```md
## Fix in this order

1. **Content inserted above visible content** at `body > main > div.promo`: 0.111 shift on / @375.
   Reserve the slot before the content arrives (min-height equal to the final height), render it below
   the fold, or overlay it with position: fixed or sticky so it does not push the page.
```

The list groups shifts by culprit and sorts by total contribution. Fix from the top; the first item often accounts for most of the score.

```md
## / @375px

| Time | Value | Cause | Culprit | Moved |
|---|---|---|---|---|
| 1446 ms | 0.111 | Content inserted above visible content | `body > main > div.promo` | `p:nth-of-type(6)` y 467→599; `p:nth-of-type(1)` y 75→207 |
```

| Column | Read it as |
|---|---|
| Time | Milliseconds after navigation. Compare it with Load: 1446 ms here is after load (266 ms), so a script inserted the banner |
| Value | This shift's score: impact fraction × distance fraction |
| Cause | One of the seven causes in SKILL.md |
| Culprit | The element that changed and caused the move. Fix this element, not the ones that moved |
| Moved | What moved and how far. 75 → 207 is 132 px: the banner's rendered height, which is the `min-height` to reserve |

Working the score back: the move was 132 px on an 812 px tall viewport, a distance fraction of 132 ÷ 812 = 0.163. The score of 0.111 then means the moved paragraphs, across their old and new positions, covered 0.111 ÷ 0.163 = 68 percent of the viewport: the impact fraction.

## The video

`report.html` shows each recording with:
- an orange box where each moved element was, and a red box where it went;
- buttons that jump to each shift and play it at 0.25×;
- a Play both control on the comparison page, so before and after run side by side.

Watch the frame before the shift: it shows what the reader was looking at when the page moved, which tells you whether to reserve space, move the content below, or overlay it.

## compare.md

```md
# Before and after · before → after

Same conditions: slow-4g network, 4× CPU. **PASS** · no page got worse

| Page | Width | Before | After | Fixed | Still there | New |
|---|---|---|---|---|---|---|
| / | 375 | 0.111 | 0 | Content inserted above visible content at `body > main > div.promo` | - | - |
```

| Column | Read it as |
|---|---|
| Same conditions | The engine refuses to call it a pass when network, CPU or widths differ |
| Fixed | Culprits present before and gone after |
| Still there | Culprits in both runs: the fix did not reach them |
| New | Culprits that appear only after: the fix moved the problem (a reserved slot that is too small shifts the other way) |
| PASS | Every page under budget and no page worse than before |

## shift.json

The same data for tools and CI:

```json
{
  "tool": "verified-ui-shift", "label": "before", "network": "slow-4g", "cpu": 4, "widths": [375], "budget": 0.1, "pass": false,
  "results": [{
    "route": "/", "width": 375, "cls": 0.111, "pass": false, "loadMs": 266,
    "shifts": [{ "t": 1446, "value": 0.111, "input": false,
      "sources": [{ "sel": "body > main > p:nth-of-type(1)", "prev": { "y": 75, "h": 72 }, "cur": { "y": 207, "h": 72 } }] }],
    "culprits": [{ "cause": "inserted-above", "culprit": "body > main > div.promo", "value": 0.111, "count": 1, "first": 1446 }],
    "steps": [{ "at": 1776, "step": "scroll pass" }]
  }]
}
```

Fields abbreviated; `sources` carries every moved element with its full rectangles.

Gate a pull request on it:

```bash
node "$VUI/ui-layout-shift/scripts/shift.mjs" --url "$PREVIEW_URL" --routes /,/pricing --label pr --compare .verified-ui/shift/main
# exit 0 within budget, 1 over budget, 2 setup problem
```

## When the report looks wrong

| Symptom | Likely reason | Do |
|---|---|---|
| CLS 0 on a page you know jumps | The jump happens after an interaction | Add `--steps` with the click or type that triggers it |
| CLS 0 locally, high in the field | Fast network hides late content | Keep the default slow-4g with 4× CPU; try `--network slow-3g` |
| Culprit is `(text)` or a wrapper | A text node or anonymous box changed | Look at the Moved column and the video to find the real source |
| Many tiny shifts on scroll | Lazy images without sizes below the fold | The scroll pass caught them; size the images |
| Unknown cause | No recorded event explains the move | Watch the frame before the shift in the video; check for JavaScript that sets heights |
