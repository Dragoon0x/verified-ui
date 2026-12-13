# Worked example: ui-sheets

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-sheets/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-sheets/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-sheets).

## The request

> build a filter bottom sheet

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > div.sheet.open:nth-of-type(2) > button.x:nth-of-type(1) is 27×29 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 12: html > body > div.sheet.open:nth-of-type(2) > button.x:nth-of-type(1) (paddingRight); html > body > div.sheet.open:nth-of-type(2) > button.x:nth-of-type(1) (paddingLeft)… |
| raw-color | No raw color literals outside token files | index.html:9 `rgba(0` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.sheet.open:nth-of-type(2): layout property transitioned (bottom) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Motion | transition: bottom 600ms: layout on every frame | transform: translateY over 280 ms |
| Semantics | A plain div | role="dialog", aria-modal and a labelled title |
| Close | A ✕ glyph with no name | "Close filters" icon button, 44 × 44 px |
| Height | Fixed 360 px | max-height: 85vh and scrolls inside |
| Action | Apply | Show 4 invoices: the result count on the button |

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
-  .dim { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); }
-  .sheet { position: fixed; left: 0; right: 0; bottom: -420px; height: 360px; padding: 20px; background: #ffffff; border-radius: 16px 16px 0 0; transition: bottom 600ms ease; }
-  .sheet.open { bottom: 0; }
-  .x { position: absolute; top: 12px; right: 12px; border: 0; background: none; font-size: 18px; }
+  .scrim { position: fixed; inset: 0; background: var(--scrim); }
+  .sheet { position: fixed; left: 0; right: 0; bottom: 0; max-height: 85vh; overflow: auto; padding: 8px 16px 24px; background: var(--paper); border-radius: var(--r-lg) var(--r-lg) 0 0; box-shadow: var(--shadow-3); transform: translateY(0); transition: transform 280ms var(--out); }
+  .grab { width: 40px; height: 4px; margin: 4px auto 12px; border-radius: var(--r-full); background: var(--surface-2); }
 </style>
 </head>
 <body>
   <main class="page stack-s" style="max-width: 640px"><h1>Invoices</h1><p>128 invoices, 4 overdue.</p></main>
-  <div class="dim"></div>
-  <div class="sheet open"><button class="x" type="button">✕</button><h2>Filter</h2><p>Status: Overdue</p><p>Customer: Any</p><button type="button" style="margin-top:12px">Apply</button></div>
+  <div class="scrim" aria-hidden="true"></div>
+  <section class="sheet stack" role="dialog" aria-modal="true" aria-labelledby="sh">
+    <div class="grab" aria-hidden="true"></div>
+    <div class="row between"><h2 id="sh">Filter invoices</h2><button class="btn btn-ghost icon-btn" type="button" aria-label="Close filters"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
+    <div class="field"><label class="label" for="st">Status</label><select class="input" id="st"><option>Overdue</option><option>Any</option></select></div>
+    <div class="field"><label class="label" for="cu">Customer</label><select class="input" id="cu"><option>Any customer</option></select></div>
+    <button class="btn btn-primary btn-block" type="button">Show 4 invoices</button>
+  </section>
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
node site/stories/measure.mjs --only ui-sheets
```
