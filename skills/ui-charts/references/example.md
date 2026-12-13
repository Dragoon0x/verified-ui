# Worked example: ui-charts

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-charts/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-charts/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-charts).

## The request

> chart monthly revenue

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | span |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 6: html > body > div.c > div.leg (rowGap); html > body > div.c > div.leg (columnGap); html > body > div.c > div.leg (rowGap) |
| raw-color | No raw color literals outside token files | index.html:10 `#bbbbbb` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Takeaway | Revenue 📈 | The finding as the subtitle: March is up 18% on February |
| Values | None: read them off bar heights | Direct labels on every bar: $32k, $40k, $44k, $52k |
| Emphasis | Four violet shades, darkest last | Gray bars with the current month in the accent color |
| Axis text | 10 px #bbbbbb (1.9:1 on white) | 12 px --muted |
| Screen readers | An unlabeled SVG | role="img" with a title and a description listing all four values |
| Legend | One swatch for one series | Removed: the title says what is plotted |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,22 +1,32 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Revenue</title>
+<title>Revenue by month</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .c { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .c svg text { font-size: 10px; fill: #bbbbbb; }
-  .leg { display: flex; gap: 10px; font-size: 11px; color: #aaaaaa; }
-  .leg i { display: inline-block; width: 10px; height: 10px; background: #8b5cf6; }
+  .chart { width: 100%; height: auto; }
+  .chart .bar { fill: var(--surface-2); }
+  .chart .bar.now { fill: var(--accent); }
+  .chart .val { font-size: 12px; fill: var(--text); font-variant-numeric: tabular-nums; }
+  .chart .axis { font-size: 12px; fill: var(--muted); }
+  .chart .base { stroke: var(--border-strong); }
 </style>
 </head>
 <body>
-  <div class="c">
-    <h1>Revenue 📈</h1>
-    <svg viewBox="0 0 260 170" width="100%"><rect x="20" y="70" width="40" height="80" fill="#c4b5fd"/><rect x="80" y="50" width="40" height="100" fill="#a78bfa"/><rect x="140" y="40" width="40" height="110" fill="#8b5cf6"/><rect x="200" y="20" width="40" height="130" fill="#7c3aed"/><text x="30" y="165">Dec</text><text x="90" y="165">Jan</text><text x="150" y="165">Feb</text><text x="210" y="165">Mar</text></svg>
-    <div class="leg"><span><i></i> Revenue</span></div>
-  </div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="stack-s"><h1>Revenue by month</h1><p class="lede">March is up 18% on February and the highest month so far.</p></div>
+    <figure class="card-s">
+      <svg class="chart" viewBox="0 0 280 190" role="img" aria-labelledby="ct cd">
+        <title id="ct">Revenue, December to March</title>
+        <desc id="cd">December $32,000, January $40,000, February $44,000, March $52,000.</desc>
+        <rect class="bar" x="20" y="90" width="44" height="64"/><rect class="bar" x="84" y="74" width="44" height="80"/><rect class="bar" x="148" y="66" width="44" height="88"/><rect class="bar now" x="212" y="50" width="44" height="104"/>
+        <text class="val" x="42" y="82" text-anchor="middle">$32k</text><text class="val" x="106" y="66" text-anchor="middle">$40k</text><text class="val" x="170" y="58" text-anchor="middle">$44k</text><text class="val" x="234" y="42" text-anchor="middle">$52k</text>
+        <line class="base" x1="12" y1="154" x2="268" y2="154"/>
+        <text class="axis" x="42" y="174" text-anchor="middle">Dec</text><text class="axis" x="106" y="174" text-anchor="middle">Jan</text><text class="axis" x="170" y="174" text-anchor="middle">Feb</text><text class="axis" x="234" y="174" text-anchor="middle">Mar</text>
+      </svg>
+    </figure>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **14/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-charts
```
