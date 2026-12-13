# Worked example: ui-critique

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-critique/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-critique/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-critique).

## The request

> review the invoice detail screen

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .meta |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 18: body > div.i > div.acts:nth-of-type(3) > button.b1:nth-of-type(1) (paddingTop); body > div.i > div.acts:nth-of-type(3) > button.b1:nth-of-type(1) (paddingBottom); body … |
| raw-color | No raw color literals outside token files | index.html:12 `#a3a3a3` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Main action | Three filled buttons in blue, green and red compete | One primary (Send reminder), one secondary, Delete as a quiet danger action |
| Hierarchy | Everything 600 weight; title and amount both 22 px | Customer as the heading, the amount at 32 px, facts at 14 px |
| Facts | One 13 px #a3a3a3 line (2.5:1 on white) | A two-column list: issued, due, sent to |
| Status | Missing: you cannot tell it is overdue | Overdue badge next to the invoice number |
| Finding format | "Looks a bit busy" | Element, problem, why it matters, fix |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,22 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Invoice</title>
+<title>INV-1042</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .i { max-width: 640px; margin: 0 auto; padding: 24px 16px; font-weight: 600; }
-  .i h1 { font-size: 22px; }
-  .i .amt { font-size: 22px; font-weight: 700; }
-  .i .meta { color: #a3a3a3; font-size: 13px; }
-  .acts { display: flex; gap: 8px; margin-top: 16px; }
-  .acts button { padding: 10px 14px; border: 0; border-radius: 8px; color: #ffffff; }
-  .b1 { background: #2563eb; } .b2 { background: #16a34a; } .b3 { background: #dc2626; }
+  .amount { font-size: var(--fs-xl); font-weight: 600; font-variant-numeric: tabular-nums; }
+  .facts { display: grid; grid-template-columns: max-content 1fr; gap: 8px 16px; font-size: var(--fs-m); }
+  .facts dt { color: var(--muted); }
+  .danger-link { color: var(--fail); }
 </style>
 </head>
 <body>
-  <div class="i">
-    <h1>Invoice INV-1042</h1>
-    <div class="amt">$1,240.00</div>
-    <div class="meta">Acme Studio · issued 1 March · due 12 March · sent to ap@acme.studio</div>
-    <div class="acts"><button class="b1" type="button">Send reminder</button><button class="b2" type="button">Mark as paid</button><button class="b3" type="button">Delete</button></div>
-  </div>
+  <main class="page stack-l" style="max-width: 640px">
+    <div class="stack-s"><p class="small muted">Invoice INV-1042 · <span class="badge badge-fail">Overdue</span></p><h1>Acme Studio</h1><p class="amount">$1,240.00</p></div>
+    <dl class="facts"><dt>Issued</dt><dd>1 March</dd><dt>Due</dt><dd>12 March</dd><dt>Sent to</dt><dd>ap@acme.studio</dd></dl>
+    <div class="row"><button class="btn btn-primary" type="button">Send reminder</button><button class="btn" type="button">Mark as paid</button><button class="btn btn-ghost danger-link" type="button">Delete</button></div>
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
node site/stories/measure.mjs --only ui-critique
```
