# Worked example: ui-choreography

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-choreography/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-choreography/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-choreography).

## The request

> animate the dashboard entrance

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .cd:nth-child(5) |
| raw-color | No raw color literals outside token files | index.html:12 `#eeeeee` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.o > h1: animation duration out of range (fly 800ms) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: div.cd runs 800ms |

## What the skill changed

| What | Before | After |
|---|---|---|
| Total time | 2.05 s until the last card lands | 440 ms until the last card lands |
| Per element | 800 ms, 40 px rise with a 2° rotation | 180 ms, 6 px rise, no rotation |
| Order | Heading and cards all fly in | Heading is still; cards follow at 40 ms steps after 60 ms |
| Labels | Same weight as values | 14 px muted label, 20 px tabular value |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,20 +1,28 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Overview</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .o { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
-  .o h1 { animation: fly 800ms ease both; }
-  .gr { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 12px; }
-  .cd { padding: 16px; border: 1px solid #eeeeee; border-radius: 10px; animation: fly 800ms ease both; }
-  .cd:nth-child(2) { animation-delay: 250ms; } .cd:nth-child(3) { animation-delay: 500ms; } .cd:nth-child(4) { animation-delay: 750ms; } .cd:nth-child(5) { animation-delay: 1000ms; } .cd:nth-child(6) { animation-delay: 1250ms; }
-  @keyframes fly { from { opacity: 0; transform: translateY(40px) rotate(-2deg); } }
+  .kpis { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }
+  .kpis > div { animation: in 180ms var(--out) backwards; animation-delay: calc(60ms + var(--i) * 40ms); }
+  .kpis strong { display: block; margin-top: 4px; font-size: var(--fs-l); font-variant-numeric: tabular-nums; }
+  @keyframes in { from { opacity: 0; transform: translateY(6px); } }
 </style>
 </head>
 <body>
-  <div class="o"><h1>Overview</h1><div class="gr"><div class="cd">Revenue<br><strong>$48,210</strong></div><div class="cd">Invoices<br><strong>1,118</strong></div><div class="cd">Overdue<br><strong>4</strong></div><div class="cd">Customers<br><strong>312</strong></div><div class="cd">Payouts<br><strong>$41,900</strong></div><div class="cd">Disputes<br><strong>0</strong></div></div></div>
+  <main class="page stack">
+    <h1>Overview</h1>
+    <div class="kpis">
+      <div class="card-s" style="--i:0"><span class="small muted">Revenue</span><strong>$48,210</strong></div>
+      <div class="card-s" style="--i:1"><span class="small muted">Invoices</span><strong>1,118</strong></div>
+      <div class="card-s" style="--i:2"><span class="small muted">Overdue</span><strong>4</strong></div>
+      <div class="card-s" style="--i:3"><span class="small muted">Customers</span><strong>312</strong></div>
+      <div class="card-s" style="--i:4"><span class="small muted">Payouts</span><strong>$41,900</strong></div>
+      <div class="card-s" style="--i:5"><span class="small muted">Disputes</span><strong>0</strong></div>
+    </div>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **13/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-choreography
```
