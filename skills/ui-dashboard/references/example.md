# Worked example: ui-dashboard

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dashboard/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dashboard/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-dashboard).

## The request

> build the overview dashboard

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .k:nth-child(1) > .l |
| overflow | No horizontal overflow at 320 px | /: page is 477px wide at 320px |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 48: body > div.dash > div.kpis:nth-of-type(1) > div.k:nth-of-type(1) (paddingTop); body > div.dash > div.kpis:nth-of-type(1) > div.k:nth-of-type(1) (paddingRight); body > d… |
| raw-color | No raw color literals outside token files | index.html:11 `#eeeeee` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Numbers | $48210.5, 1118 and 11.333: no separators, mixed precision | $48,210, 1,118 and 11.3 in tabular figures |
| Labels | 11 px uppercase #999999 (2.8:1 on white) | 14 px sentence case in --muted |
| Trend color | Green for every rise, including slower payment | Green means good: fewer overdue is green, slower payment is red |
| Trend text | ▲ 12% | An icon plus the comparison: 12% vs February |
| Freshness | Data updated just now | March so far · updated 09:41 |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,31 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Dashboard</title>
+<title>Overview</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .dash { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
-  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 12px; }
-  .k { padding: 14px; border: 1px solid #eeeeee; border-radius: 8px; }
-  .k .l { font-size: 11px; color: #999999; text-transform: uppercase; }
-  .k .v { font-size: 26px; font-weight: 700; }
-  .k .d { font-size: 13px; color: #22c55e; }
-  .k .d.neg { color: #ef4444; }
-  .note { margin-top: 18px; font-size: 15px; color: #888888; }
+  .kpi strong { display: block; margin: 4px 0; font-size: var(--fs-h); font-variant-numeric: tabular-nums; }
+  .delta { display: inline-flex; align-items: center; gap: 4px; font-size: var(--fs-m); }
+  .up { color: var(--pass); } .down { color: var(--fail); }
+  .delta .icon { width: 16px; height: 16px; }
 </style>
 </head>
 <body>
-  <div class="dash">
-    <h1>Overview</h1>
-    <div class="kpis">
-      <div class="k"><div class="l">Revenue</div><div class="v">$48210.5</div><div class="d">▲ 12%</div></div>
-      <div class="k"><div class="l">Invoices</div><div class="v">1118</div><div class="d">▲ 4%</div></div>
-      <div class="k"><div class="l">Overdue</div><div class="v">4</div><div class="d neg">▼ 2</div></div>
-      <div class="k"><div class="l">Avg days to pay</div><div class="v">11.333</div><div class="d">▲ 0.5</div></div>
+  <main class="page stack">
+    <div class="row between"><h1>Overview</h1><p class="small muted">March so far · updated 09:41</p></div>
+    <div class="grid-3" style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr))">
+      <section class="card-s kpi" aria-label="Revenue"><span class="small muted">Revenue</span><strong>$48,210</strong><span class="delta up"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l5-5 5 5"/></svg>12% vs February</span></section>
+      <section class="card-s kpi" aria-label="Invoices sent"><span class="small muted">Invoices sent</span><strong>1,118</strong><span class="delta up"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l5-5 5 5"/></svg>4% vs February</span></section>
+      <section class="card-s kpi" aria-label="Overdue"><span class="small muted">Overdue</span><strong>4</strong><span class="delta up"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>2 fewer than last week</span></section>
+      <section class="card-s kpi" aria-label="Days to get paid"><span class="small muted">Days to get paid</span><strong>11.3</strong><span class="delta down"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l5-5 5 5"/></svg>0.5 days slower</span></section>
     </div>
-    <div class="note">Data updated just now.</div>
-  </div>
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
node site/stories/measure.mjs --only ui-dashboard
```
