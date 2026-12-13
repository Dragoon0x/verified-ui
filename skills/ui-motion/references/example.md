# Worked example: ui-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-motion).

## The request

> add motion to the invoice list

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| raw-color | No raw color literals outside token files | index.html:10 `#22c55e` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: body > div.l > ul > li.item:nth-of-type(1): transition: all (animates layout by accident) (all) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: span.live loops forever |

## What the skill changed

| What | Before | After |
|---|---|---|
| Hover | transition: all 600ms; margin-left and padding grow, so rows reflow | transform: translateX(4px) and background over 120 ms; nothing reflows |
| Live dot | Pulses forever, even with reduced motion on | Still dot plus "Live, updated 09:41" |
| Easing | ease-in-out, slow to start | cubic-bezier(0.22, 1, 0.36, 1): fast in, soft landing |
| Reduced motion | Ignored | Durations drop to 1 ms under prefers-reduced-motion |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,20 +1,21 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoices</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .l { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .live { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: #22c55e; animation: pulse 1.2s ease-in-out infinite; }
-  @keyframes pulse { 50% { transform: scale(1.6); opacity: 0.4; } }
-  .item { display: flex; justify-content: space-between; padding: 12px; margin: 8px 0; border: 1px solid #eeeeee; border-radius: 8px; list-style: none; transition: all 600ms ease-in-out; }
-  .item:hover { margin-left: 12px; padding: 16px 12px; background: #f5f3ff; }
-  ul { padding: 0; }
+  .item { display: flex; justify-content: space-between; gap: 12px; padding: 12px 16px; border: 1px solid var(--border); border-radius: var(--r-md); background: var(--paper); transition: transform var(--fast) var(--out), background-color var(--fast) var(--out); }
+  .item:hover { transform: translateX(4px); background: var(--surface); }
+  .status { display: inline-flex; align-items: center; gap: 8px; font-size: var(--fs-m); color: var(--muted); font-weight: 400; }
+  .dot { width: 8px; height: 8px; border-radius: var(--r-full); background: var(--pass); }
 </style>
 </head>
 <body>
-  <div class="l"><h1>Invoices <span class="live"></span></h1><ul><li class="item"><span>INV-1042 · Acme Studio</span><span class="num">$1,240.00</span></li><li class="item"><span>INV-1041 · Field &amp; Co</span><span class="num">$860.50</span></li><li class="item"><span>INV-1040 · Oak Dental</span><span class="num">$12,500.00</span></li></ul></div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="row between"><h1>Invoices</h1><span class="status"><span class="dot" aria-hidden="true"></span>Live, updated 09:41</span></div>
+    <ul class="stack-s" style="list-style:none;padding:0"><li class="item"><span>INV-1042 · Acme Studio</span><span class="num">$1,240.00</span></li><li class="item"><span>INV-1041 · Field &amp; Co</span><span class="num">$860.50</span></li><li class="item"><span>INV-1040 · Oak Dental</span><span class="num">$12,500.00</span></li></ul>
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
node site/stories/measure.mjs --only ui-motion
```
