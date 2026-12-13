# Verified UI scorecard · docs site · light

Routes: 54 (every page and every skill page) · Widths: 375 / 768 / 1440 px, plus the slow-4g 4× CPU layout-shift pass at 375 · Color scheme: light · Source scan: on (`--src-ignore stories,meta.js`: the before pages are deliberate failures and meta.js is generated data)
Palette: warm-gray neutrals with one blue accent, every text step tuned to clear 4.5:1 on every fill it can sit on.

**Automated: 17/17 passed** on every route · Verdict: **PASS**

| Batch | Routes | Automated |
|---|---|---|
| 1 | 14 | 17/17 |
| 2 | 14 | 17/17 |
| 3 | 14 | 17/17 |
| 4 | 12 | 17/17 |
| judge run | /#overview, /#stories, /#ui-layout-shift | 17/17 |

## Visual judge

| Dimension | Average | Minimum to pass |
|---|---|---|
| hierarchy | 4.4 | 4 on every screen |
| alignment | 4.8 | 4 on every screen |
| density | 4 | 4 on every screen |
| consistency | 5 | 4 on every screen |

Judged screenshots: 9 (/#overview, /#stories, /#ui-layout-shift at three widths). Every screen scored 4 or higher on every dimension.

What this pass caught on the new story sections: skill links in the stories table were 17 px tall (now 44 px), engine findings quoted in a story tripped the AI-tells check (now shown as code), one finding ran 86 characters per line at 1440 (now capped), and the ship story's deliberately broken page threw inside its frame (it now runs with scripts off, with a note; Open page runs it). The judge then caught the stories table hiding its scores off-screen on phones; the request now folds under the skill name.
