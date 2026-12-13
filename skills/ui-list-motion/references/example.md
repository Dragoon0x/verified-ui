# Worked example: ui-list-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-list-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-list-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-list-motion).

## The request

> animate the activity feed

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 24: body > div.a > ul > li:nth-of-type(1) (paddingTop); body > div.a > ul > li:nth-of-type(1) (paddingBottom); body > div.a > ul > li:nth-of-type(2) (paddingTop) |
| raw-color | No raw color literals outside token files | index.html:11 `#eeeeee` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: body > div.a > ul > li:nth-of-type(1): layout property animated (grow: maxHeight) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: li runs 700ms |

## What the skill changed

| What | Before | After |
|---|---|---|
| Property | max-height from 0 to 60 px: every row below reflows | opacity and a 6 px translateY |
| Duration | 700 ms per row | 180 ms per row |
| Stagger | 300 ms between rows: the fourth row starts at 900 ms | 30 ms between rows: the fourth starts at 90 ms |
| Rows | Text only | Event and time, split left and right |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,19 +1,24 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Activity</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .a { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .a ul { padding: 0; list-style: none; }
-  .a li { overflow: hidden; padding: 10px 0; border-bottom: 1px solid #eeeeee; animation: grow 700ms ease both; }
-  .a li:nth-child(2) { animation-delay: 300ms; } .a li:nth-child(3) { animation-delay: 600ms; } .a li:nth-child(4) { animation-delay: 900ms; }
-  @keyframes grow { from { max-height: 0; opacity: 0; } to { max-height: 60px; opacity: 1; } }
+  .feed li { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); animation: in 180ms var(--out) backwards; animation-delay: calc(var(--i) * 30ms); }
+  @keyframes in { from { opacity: 0; transform: translateY(6px); } }
 </style>
 </head>
 <body>
-  <div class="a"><h1>Activity</h1><ul><li>Acme Studio paid INV-1042</li><li>Field &amp; Co opened INV-1041</li><li>Reminder sent for INV-1040</li><li>Oak Dental paid INV-1039</li></ul></div>
+  <main class="page stack" style="max-width: 640px">
+    <h1>Activity</h1>
+    <ul class="feed" style="list-style:none;padding:0">
+      <li style="--i:0"><span>Acme Studio paid INV-1042</span><span class="small muted">09:41</span></li>
+      <li style="--i:1"><span>Field &amp; Co opened INV-1041</span><span class="small muted">09:12</span></li>
+      <li style="--i:2"><span>Reminder sent for INV-1040</span><span class="small muted">08:30</span></li>
+      <li style="--i:3"><span>Oak Dental paid INV-1039</span><span class="small muted">Yesterday</span></li>
+    </ul>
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
node site/stories/measure.mjs --only ui-list-motion
```
