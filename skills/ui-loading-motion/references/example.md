# Worked example: ui-loading-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-loading-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-loading-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-loading-motion).

## The request

> add a loading state to the invoice list

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 10: div#list > div.row:nth-of-type(1) (paddingTop); div#list > div.row:nth-of-type(1) (paddingBottom); div#list > div.row:nth-of-type(2) (paddingTop) |
| raw-color | No raw color literals outside token files | index.html:10 `#e5e5e5` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Placeholder | A spinner plus two shimmer bars for a five-row list | Five skeleton rows at the real 48 px row height |
| Arrival | Five 49 px rows replace a short placeholder: the text below jumps | Rows replace bones of the same height: nothing below moves |
| Motion | Spinner at 800 ms and shimmer at 1.4 s, both forever | A slow 1.6 s opacity breathe, removed under reduced motion |
| Status | None | "Loading 5 invoices…" then "5 invoices" in a status region, aria-busy on the list |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,21 +1,25 @@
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
-  .spin { width: 28px; height: 28px; margin: 16px auto; border: 3px solid #e5e5e5; border-top-color: #6366f1; border-radius: 50%; animation: spin 800ms linear infinite; }
-  @keyframes spin { to { transform: rotate(360deg); } }
-  .sk { height: 18px; margin: 10px 0; border-radius: 4px; background: linear-gradient(90deg, #eeeeee, #f8f8f8, #eeeeee); background-size: 200%; animation: sh 1.4s infinite; }
-  @keyframes sh { to { background-position: -200% 0; } }
-  .row { padding: 14px 0; border-bottom: 1px solid #eeeeee; }
+  .rows { list-style: none; padding: 0; }
+  .rows li { display: flex; align-items: center; min-height: 48px; border-bottom: 1px solid var(--border); }
+  .bone { display: block; width: 60%; height: 12px; border-radius: var(--r-sm); background: var(--surface); animation: breathe 1.6s ease-in-out infinite; }
+  @keyframes breathe { 50% { opacity: 0.55; } }
+  @media (prefers-reduced-motion: reduce) { .bone { animation: none; } }
 </style>
 </head>
 <body>
-  <div class="l"><h1>Invoices</h1><div id="list"><div class="spin"></div><div class="sk"></div><div class="sk"></div></div><p>Showing invoices from the last 30 days.</p></div>
-  <script>setTimeout(() => { document.getElementById('list').innerHTML = ['INV-1042 · Acme Studio', 'INV-1041 · Field & Co', 'INV-1040 · Oak Dental', 'INV-1039 · Lumen Labs', 'INV-1038 · North Pier'].map(t => '<div class="row">' + t + '</div>').join(''); }, 1200);</script>
+  <main class="page stack" style="max-width: 640px">
+    <h1>Invoices</h1>
+    <p class="small muted" role="status" id="st">Loading 5 invoices…</p>
+    <ul class="rows" id="list" aria-busy="true"><li><span class="bone"></span></li><li><span class="bone"></span></li><li><span class="bone"></span></li><li><span class="bone"></span></li><li><span class="bone"></span></li></ul>
+    <p>Showing invoices from the last 30 days.</p>
+  </main>
+  <script>setTimeout(() => { const l = document.getElementById('list'); l.innerHTML = ['INV-1042 · Acme Studio', 'INV-1041 · Field &amp; Co', 'INV-1040 · Oak Dental', 'INV-1039 · Lumen Labs', 'INV-1038 · North Pier'].map(t => '<li>' + t + '</li>').join(''); l.setAttribute('aria-busy', 'false'); document.getElementById('st').textContent = '5 invoices'; }, 1200);</script>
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
node site/stories/measure.mjs --only ui-loading-motion
```
