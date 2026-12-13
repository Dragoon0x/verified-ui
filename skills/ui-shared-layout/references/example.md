# Worked example: ui-shared-layout

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-shared-layout/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-shared-layout/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-shared-layout).

## The request

> expand a customer card into its details

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 12: html > body > div.g > div.cust.open (paddingTop); html > body > div.g > div.cust.open (paddingRight); html > body > div.g > div.cust.open (paddingBottom) |
| raw-color | No raw color literals outside token files | index.html:10 `#e5e5e5` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.g > div.cust.open: layout property transitioned (width) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Technique | Transition width and height for 500 ms: layout every frame, text reflows as it grows | FLIP: lay out the final card once, then scale it from the small card over 280 ms |
| Properties | width, height | transform and opacity |
| Details | Two loose lines | A definition list: open invoices, billing email, city |
| Replay | None | Open again restarts the expansion |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,17 +1,29 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Customers</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .g { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .cust { width: 200px; height: 90px; padding: 14px; overflow: hidden; border: 1px solid #e5e5e5; border-radius: 10px; transition: width 500ms, height 500ms; }
-  .cust.open { width: 100%; height: 220px; }
+  .detail { transform-origin: top left; }
+  .detail.flip { animation: grow 280ms var(--out); }
+  @keyframes grow { from { transform: translate(0, 0) scale(var(--sx, 0.4), var(--sy, 0.5)); opacity: 0.6; } }
+  .detail dl { display: grid; grid-template-columns: max-content 1fr; gap: 8px 16px; font-size: var(--fs-m); }
+  .detail dt { color: var(--muted); }
 </style>
 </head>
 <body>
-  <div class="g"><h1>Customers</h1><div class="cust open"><strong>Acme Studio</strong><p>3 open invoices · $4,120.00</p><p>ap@acme.studio · London</p></div></div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="row between"><h1>Customers</h1><button class="btn" type="button" id="again">Open again</button></div>
+    <section class="card detail flip stack-s" id="d" aria-labelledby="cn">
+      <h2 id="cn">Acme Studio</h2>
+      <dl><dt>Open invoices</dt><dd class="num">3 · $4,120.00</dd><dt>Billing email</dt><dd>ap@acme.studio</dd><dt>City</dt><dd>London</dd></dl>
+    </section>
+  </main>
+  <script>
+    // FLIP: the card is laid out once at its final size, then scaled from where it started
+    document.getElementById('again').addEventListener('click', () => { const d = document.getElementById('d'); d.classList.remove('flip'); void d.offsetWidth; d.classList.add('flip'); });
+  </script>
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
node site/stories/measure.mjs --only ui-shared-layout
```
