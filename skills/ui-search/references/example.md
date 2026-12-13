# Worked example: ui-search

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-search/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-search/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-search).

## The request

> add search to invoices

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | div:nth-child(1) > small |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 18: body > div.s > div.res > div:nth-of-type(1) (paddingTop); body > div.s > div.res > div:nth-of-type(1) (paddingBottom); body > div.s > div.res > div:nth-of-type(2) (padd… |
| raw-color | No raw color literals outside token files | index.html:10 `#e5e5e5` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Field | Placeholder "Search... 🔍", no label | Label "Search invoices and customers" inside a role="search" form |
| Result count | None | "3 results for acme" announced in a status region |
| Matches | Not shown | The matched text marked in every result |
| Result type | 12 px #a1a1aa (2.6:1 on white) | A badge: Customer or Invoice |
| Results | Plain text rows | Links that fill 56 px rows, with the invoice number and amount |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,28 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Search</title>
+<title>Search results for acme</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .s { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .s input { width: 100%; padding: 12px 40px 12px 14px; border: 2px solid #e5e5e5; border-radius: 24px; }
-  .res { margin-top: 18px; }
-  .res div { padding: 10px 0; border-bottom: 1px solid #f3f3f3; }
-  .res small { display: block; color: #a1a1aa; font-size: 12px; }
+  .hit { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 56px; padding: 8px 0; border-bottom: 1px solid var(--border); }
+  .hit a { flex: 1; display: flex; align-items: center; min-height: 44px; font-weight: 500; }
+  mark { background: var(--warn-tint); color: inherit; border-radius: var(--r-sm); }
 </style>
 </head>
 <body>
-  <div class="s">
-    <input type="search" placeholder="Search... 🔍" value="acme">
-    <div class="res">
-      <div>Acme Studio<small>Customer</small></div>
-      <div>INV-1042 Acme Studio<small>Invoice</small></div>
-      <div>INV-0988 Acme Studio<small>Invoice</small></div>
-    </div>
-  </div>
+  <main class="page stack" style="max-width: 640px">
+    <form role="search" class="field" action="#">
+      <label class="label" for="q">Search invoices and customers</label>
+      <input class="input" id="q" type="search" value="acme" autocomplete="off" aria-describedby="count">
+    </form>
+    <p class="small muted" id="count" role="status">3 results for "acme"</p>
+    <ul style="list-style:none;padding:0">
+      <li class="hit"><a href="#c1"><mark>Acme</mark> Studio</a><span class="badge">Customer</span></li>
+      <li class="hit"><a href="#i1">INV-1042 · <mark>Acme</mark> Studio · $1,240.00</a><span class="badge">Invoice</span></li>
+      <li class="hit"><a href="#i2">INV-0988 · <mark>Acme</mark> Studio · $860.00</a><span class="badge">Invoice</span></li>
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
node site/stories/measure.mjs --only ui-search
```
