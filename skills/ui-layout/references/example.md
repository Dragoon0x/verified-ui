# Worked example: ui-layout

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-layout).

## The request

> lay out the account overview

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| overflow | No horizontal overflow at 320 px | /: page is 720px wide at 320px |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 18px × 30: body > div.acc > div.tiles:nth-of-type(1) > div.tile:nth-of-type(1) (paddingTop); body > div.acc > div.tiles:nth-of-type(1) > div.tile:nth-of-type(1) (paddingBottom); b… |
| raw-color | No raw color literals outside token files | index.html:12 `#e5e5e5` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Width | width: 720px, so a 320 px phone scrolls sideways | max-width: 720px with a fluid page |
| Tiles | Flex row that squeezes three tiles at any width | Grid with minmax(min(100%, 240px), 1fr): three across, then one per row |
| Spacing | 6, 14, 15, 18, 20, 22, 26 and 30 px | 4, 8, 16 and 24 px |
| Labels | Same size and color as the value | 14 px muted label over a 24 px tabular figure |
| Plan | One run-on line with a bold fragment | Its own card: a heading and one sentence |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,28 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Account</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .acc { width: 720px; margin: 0 auto; padding: 30px 20px; }
-  .acc h1 { margin-bottom: 22px; }
-  .tiles { display: flex; gap: 14px; }
-  .tile { flex: 1; padding: 18px 15px; border: 1px solid #e5e5e5; border-radius: 10px; }
-  .tile b { display: block; font-size: 24px; margin-top: 6px; }
-  .plan { margin-top: 26px; padding: 18px; border: 1px solid #e5e5e5; border-radius: 10px; }
+  .stat strong { display: block; margin-top: 4px; font-size: var(--fs-h); font-variant-numeric: tabular-nums; }
 </style>
 </head>
 <body>
-  <div class="acc">
+  <main class="page stack-l" style="max-width: 720px">
     <h1>Account</h1>
-    <div class="tiles">
-      <div class="tile">Balance<b>$1,240.00</b></div>
-      <div class="tile">Next payout<b>14 March</b></div>
-      <div class="tile">Open invoices<b>3</b></div>
+    <div class="grid-3">
+      <div class="card-s stat"><span class="small muted">Balance</span><strong>$1,240.00</strong></div>
+      <div class="card-s stat"><span class="small muted">Next payout</span><strong>14 March</strong></div>
+      <div class="card-s stat"><span class="small muted">Open invoices</span><strong>3</strong></div>
     </div>
-    <div class="plan"><strong>Growth plan</strong> · renews 1 April<br>Up to 10 seats and unlimited invoices.</div>
-  </div>
+    <section class="card stack-s">
+      <h2>Growth plan</h2>
+      <p class="muted">Renews 1 April. Up to 10 seats and unlimited invoices.</p>
+    </section>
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
node site/stories/measure.mjs --only ui-layout
```
