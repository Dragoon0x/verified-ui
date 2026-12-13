# Worked example: ui-learn

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-learn/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-learn/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-learn).

## The request

> remember: no shadows on cards, and stop using all caps on buttons

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > div.c > div.cc:nth-of-type(1) > button is 124×33 |
| raw-color | No raw color literals outside token files | index.html:10 `rgba(0` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Cards | 0 10px 30px shadow at 18% black | 1 px --border, no shadow |
| Buttons | 11 px uppercase with 0.12em tracking, 33 px tall | 14 px sentence case, 44 px |
| Memory | Corrected again next session | Both rules written to design.md with the reason, applied from then on |
| Scope | Only the screen you complained about | Every screen built after the correction |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,20 +1,19 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Customers</title>
 <link rel="stylesheet" href="../story.css">
-<style>
-  .c { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .cc { margin-top: 16px; padding: 20px; border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18); }
-  .cc button { margin-top: 12px; padding: 8px 12px; border: 0; border-radius: 6px; background: #111111; color: #ffffff; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; }
-</style>
 </head>
 <body>
-  <div class="c"><h1>Customers</h1>
-    <div class="cc"><strong>Acme Studio</strong><p>3 open invoices</p><button type="button">View invoices</button></div>
-    <div class="cc"><strong>Field &amp; Co</strong><p>1 open invoice</p><button type="button">View invoices</button></div>
-  </div>
+  <main class="page stack" style="max-width: 640px">
+    <h1>Customers</h1>
+    <ul class="stack-s" style="list-style:none;padding:0">
+      <li class="card-s row between"><div><p><strong>Acme Studio</strong></p><p class="small muted">3 open invoices</p></div><a class="btn" href="#acme">View invoices</a></li>
+      <li class="card-s row between"><div><p><strong>Field &amp; Co</strong></p><p class="small muted">1 open invoice</p></div><a class="btn" href="#field">View invoices</a></li>
+    </ul>
+    <aside class="card-s small"><p class="label">Learned from your corrections</p><p class="muted">Cards: no shadows, a 1 px border. Buttons: sentence case, never all caps.</p></aside>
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
node site/stories/measure.mjs --only ui-learn
```
