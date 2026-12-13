# Worked example: ui-motion-perf

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion-perf/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion-perf/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-motion-perf).

## The request

> the customer cards stutter on hover

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| raw-color | No raw color literals outside token files | index.html:10 `#ffffff` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.g > div.k:nth-of-type(1): layout property transitioned (top) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Lift | top: -6px: layout and paint on every frame | transform: translateY(-4px): compositor only |
| Shadow | box-shadow animated from small to large: repaint every frame | A second, larger shadow on a pseudo-element that only fades its opacity |
| will-change | top, box-shadow, filter, width on six cards at all times | None: transform and opacity are already cheap |
| Transitions | top, box-shadow, filter and width at 300 ms | transform and opacity at 200 ms |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,18 +1,21 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Customers</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .g { max-width: 960px; margin: 0 auto; padding: 24px 16px; display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
-  .k { position: relative; top: 0; padding: 20px; border-radius: 12px; background: #ffffff; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1); filter: blur(0); transition: top 300ms, box-shadow 300ms, filter 300ms, width 300ms; will-change: top, box-shadow, filter, width; }
-  .k:hover { top: -6px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25); }
+  .cust { position: relative; display: block; padding: 24px 16px; border-radius: var(--r-lg); background: var(--paper); box-shadow: var(--shadow-1); color: inherit; text-decoration: none; transition: transform 200ms var(--out); }
+  .cust::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--shadow-3); opacity: 0; transition: opacity 200ms var(--out); }
+  .cust:hover { transform: translateY(-4px); }
+  .cust:hover::after { opacity: 1; }
 </style>
 </head>
 <body>
-  <h1 style="padding: 24px 16px 0; max-width: 960px; margin: 0 auto">Customers</h1>
-  <div class="g"><div class="k">Acme Studio</div><div class="k">Field &amp; Co</div><div class="k">Oak Dental</div><div class="k">Lumen Labs</div><div class="k">North Pier</div><div class="k">Kite &amp; Key</div></div>
+  <main class="page stack">
+    <h1>Customers</h1>
+    <div class="grid-3"><a class="cust" href="#c1">Acme Studio</a><a class="cust" href="#c2">Field &amp; Co</a><a class="cust" href="#c3">Oak Dental</a><a class="cust" href="#c4">Lumen Labs</a><a class="cust" href="#c5">North Pier</a><a class="cust" href="#c6">Kite &amp; Key</a></div>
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
node site/stories/measure.mjs --only ui-motion-perf
```
