# Worked example: ui-dialogs

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dialogs/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dialogs/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-dialogs).

## The request

> add a delete confirmation

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .ok |
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > div.ov > div.m > button.x:nth-of-type(1) is 23×26 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 12: body > div.ov > div.m > button.x:nth-of-type(1) (paddingRight); body > div.ov > div.m > button.x:nth-of-type(1) (paddingLeft); body > div.ov > div.m > button:nth-of-type… |
| raw-color | No raw color literals outside token files | index.html:9 `rgba(0` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.ov > div.m: animation duration out of range (pop 600ms) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Question | Are you sure? This action cannot be undone. | Delete invoice INV-1042? Names the invoice, the amount and what is kept |
| Buttons | OK and Cancel | Keep invoice (focused first) and Delete invoice in the danger color |
| Close × | A glyph with no accessible name | Removed: Keep invoice and Escape close it |
| Semantics | A centered div | role="alertdialog" with aria-modal, labelled and described |
| Entrance | 600 ms from scale(0.5) with a back-out overshoot | 200 ms from scale(0.96) with opacity |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,20 +1,25 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoices</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .ov { position: fixed; inset: 0; display: grid; place-items: center; background: rgba(0, 0, 0, 0.6); }
-  .m { width: 340px; padding: 22px; border-radius: 14px; background: #ffffff; text-align: center; animation: pop 600ms cubic-bezier(0.68, -0.55, 0.27, 1.55); }
-  @keyframes pop { from { transform: scale(0.5); opacity: 0; } }
-  .m .x { float: right; border: 0; background: none; }
-  .m .ok { margin-top: 14px; padding: 8px 18px; border: 0; border-radius: 6px; background: #3b82f6; color: #ffffff; }
+  .backdrop { position: fixed; inset: 0; display: grid; place-items: center; padding: 16px; background: var(--scrim); }
+  .dialog { width: min(100%, 440px); padding: 24px; border-radius: var(--r-lg); background: var(--paper); box-shadow: var(--shadow-3); animation: enter 200ms var(--out); }
+  @keyframes enter { from { opacity: 0; transform: scale(0.96); } }
+  .danger { background: var(--fail); border-color: var(--fail); color: var(--on-accent); }
 </style>
 </head>
 <body>
   <main class="page stack-s" style="max-width: 640px"><h1>Invoices</h1><p>128 invoices, 4 overdue.</p></main>
-  <div class="ov"><div class="m"><button class="x" type="button">×</button><h2>Are you sure?</h2><p>This action cannot be undone.</p><button class="ok" type="button">OK</button> <button type="button">Cancel</button></div></div>
+  <div class="backdrop">
+    <section class="dialog stack" role="alertdialog" aria-modal="true" aria-labelledby="dt" aria-describedby="dd">
+      <h2 id="dt">Delete invoice INV-1042?</h2>
+      <p id="dd" class="muted">The $1,240.00 invoice to Acme Studio is removed for you and your team. Payments already received stay in your payout history.</p>
+      <div class="row" style="justify-content: flex-end"><button class="btn" type="button" autofocus>Keep invoice</button><button class="btn danger" type="button">Delete invoice</button></div>
+    </section>
+  </div>
 </body>
 </html>
```

## Result

Automated checks: **12/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-dialogs
```
