# Worked example: ui-gestures

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-gestures/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-gestures/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-gestures).

## The request

> add swipe to archive on payment rows

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 18px × 24: body > div.p > div.row-s:nth-of-type(1) > div.card-g.swiped (paddingTop); body > div.p > div.row-s:nth-of-type(1) > div.card-g.swiped (paddingRight); body > div.p > div… |
| raw-color | No raw color literals outside token files | index.html:10 `#ef4444` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: body > div.p > div.row-s:nth-of-type(1) > div.card-g.swiped: layout property transitioned (left) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Movement | transition: left 400ms: layout runs on every frame of the drag | transform: translateX over 200 ms, the drag stays on the compositor |
| Other ways in | Swipe only: no way to archive with a mouse, keyboard or switch | An Archive button on every row |
| Scroll conflict | None handled | touch-action: pan-y so vertical scrolling still works |
| What is under the row | A red slab with no label | The word Archive in the fail color on its tint |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,23 +1,24 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Inbox</title>
+<title>Payments to review</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .p { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .row-s { position: relative; overflow: hidden; height: 60px; margin: 8px 0; border-radius: 8px; background: #ef4444; }
-  .card-g { position: absolute; left: 0; right: 0; top: 0; height: 60px; padding: 18px; background: #ffffff; border: 1px solid #eeeeee; border-radius: 8px; transition: left 400ms; }
-  .card-g.swiped { left: -120px; }
+  .swipe { position: relative; overflow: hidden; border-radius: var(--r-md); background: var(--fail-tint); }
+  .swipe .under { position: absolute; inset: 0 16px 0 auto; display: flex; align-items: center; color: var(--fail); font-size: var(--fs-m); font-weight: 500; }
+  .swipe .over { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 8px 8px 16px; background: var(--paper); border: 1px solid var(--border); border-radius: var(--r-md); transition: transform 200ms var(--out); touch-action: pan-y; }
+  .swipe .over.peek { transform: translateX(-96px); }
 </style>
 </head>
 <body>
-  <div class="p">
-    <h1>Payments to review</h1>
-    <p class="small">Swipe left to archive.</p>
-    <div class="row-s"><div class="card-g swiped">Acme Studio · $1,240.00</div></div>
-    <div class="row-s"><div class="card-g">Field &amp; Co · $860.50</div></div>
-  </div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="stack-s"><h1>Payments to review</h1><p class="small muted">Swipe a row left to archive it, or use its Archive button.</p></div>
+    <ul class="stack-s" style="list-style:none;padding:0">
+      <li class="swipe"><span class="under" aria-hidden="true">Archive</span><div class="over peek"><span>Acme Studio · $1,240.00</span><button class="btn btn-ghost" type="button">Archive</button></div></li>
+      <li class="swipe"><span class="under" aria-hidden="true">Archive</span><div class="over"><span>Field &amp; Co · $860.50</span><button class="btn btn-ghost" type="button">Archive</button></div></li>
+    </ul>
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
node site/stories/measure.mjs --only ui-gestures
```
