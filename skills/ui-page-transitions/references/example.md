# Worked example: ui-page-transitions

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-page-transitions/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-page-transitions/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-page-transitions).

## The request

> animate moving between invoice pages

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > div.pg > nav > a:nth-of-type(1) is 63×20 |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.pg: layout property animated (swoop: marginLeft) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Transition | 1000 ms, sliding margin-left from 200 px | 200 ms fade with a 4 px rise, transform and opacity only |
| Where you are | Two loose links | A breadcrumb with aria-current="page" |
| Focus | Left on the old link | The new page heading takes focus (tabindex="-1") |
| Reduced motion | Same swoop | Durations drop to 1 ms |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,17 +1,22 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Invoice</title>
+<title>INV-1042 · Invoices</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .pg { max-width: 640px; margin: 0 auto; padding: 24px 16px; animation: swoop 1000ms ease-in-out; }
-  @keyframes swoop { from { opacity: 0; margin-left: 200px; } }
-  nav a { margin-right: 12px; }
+  .view { animation: in 200ms var(--out); }
+  @keyframes in { from { opacity: 0; transform: translateY(4px); } }
+  .crumbs { display: flex; gap: 8px; font-size: var(--fs-m); }
+  .crumbs a { display: inline-flex; align-items: center; min-height: 44px; }
 </style>
 </head>
 <body>
-  <div class="pg"><nav><a href="#list">Invoices</a><a href="#c">Customers</a></nav><h1>INV-1042</h1><p>Acme Studio · $1,240.00</p></div>
+  <main class="page stack-s view" style="max-width: 640px">
+    <nav class="crumbs" aria-label="Breadcrumb"><a href="#list">Invoices</a><span aria-hidden="true">/</span><span aria-current="page">INV-1042</span></nav>
+    <h1 tabindex="-1">INV-1042</h1>
+    <p>Acme Studio · $1,240.00</p>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **15/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-page-transitions
```
