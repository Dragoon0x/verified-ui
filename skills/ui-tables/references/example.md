# Worked example: ui-tables

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-tables/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-tables/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-tables).

## The request

> build the invoices table

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | tr:nth-child(1) > td:nth-child(1) |
| overflow | No horizontal overflow at 320 px | /: page is 776px wide at 320px |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 120: table > tbody > tr:nth-of-type(1) > td:nth-of-type(1) (paddingRight); table > tbody > tr:nth-of-type(1) > td:nth-of-type(1) (paddingLeft); table > tbody > tr:nth-of-typ… |
| raw-color | No raw color literals outside token files | index.html:11 `#eeeeee` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Width | table width: 760px, the phone scrolls the whole page sideways | The table scrolls inside a keyboard-reachable region; the page stays put |
| Header | A bold first row of td cells in #999999 (2.8:1 on white) | thead with th scope="col" in --muted |
| Amounts | $1240, $860.5, $12500, left aligned | $1,240.00, $860.50, $12,500.00, right aligned in tabular figures |
| Dates | 2024-03-01 | 1 Mar 2024 |
| Status | Lowercase words | Badges: Paid in pass colors, Overdue in fail colors, Sent neutral |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoices</title>
 <link rel="stylesheet" href="../story.css">
-<style>
-  .w { padding: 24px 16px; }
-  table { width: 760px; border-collapse: collapse; font-size: 13px; }
-  td { padding: 9px 6px; border-bottom: 1px solid #eeeeee; }
-  tr:first-child td { font-weight: 700; color: #999999; }
-</style>
 </head>
 <body>
-  <div class="w">
-    <h1>Invoices</h1>
-    <table>
-      <tr><td>Invoice</td><td>Customer</td><td>Issued</td><td>Amount</td><td>Status</td></tr>
-      <tr><td>INV-1042</td><td>Acme Studio</td><td>2024-03-01</td><td>$1240</td><td>paid</td></tr>
-      <tr><td>INV-1041</td><td>Field &amp; Co</td><td>2024-02-27</td><td>$860.5</td><td>overdue</td></tr>
-      <tr><td>INV-1040</td><td>Oak Dental Group</td><td>2024-02-20</td><td>$12500</td><td>sent</td></tr>
-    </table>
-  </div>
+  <main class="page stack">
+    <div class="row between"><h1>Invoices</h1><a class="btn btn-primary" href="#new">New invoice</a></div>
+    <div class="table-wrap" role="region" aria-label="Invoices" tabindex="0">
+      <table class="table">
+        <caption class="sr-only">Invoices, newest first</caption>
+        <thead><tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Issued</th><th scope="col" class="num">Amount</th><th scope="col">Status</th></tr></thead>
+        <tbody>
+          <tr><td>INV-1042</td><td>Acme Studio</td><td>1 Mar 2024</td><td class="num">$1,240.00</td><td><span class="badge badge-pass">Paid</span></td></tr>
+          <tr><td>INV-1041</td><td>Field &amp; Co</td><td>27 Feb 2024</td><td class="num">$860.50</td><td><span class="badge badge-fail">Overdue</span></td></tr>
+          <tr><td>INV-1040</td><td>Oak Dental Group</td><td>20 Feb 2024</td><td class="num">$12,500.00</td><td><span class="badge">Sent</span></td></tr>
+        </tbody>
+      </table>
+    </div>
+    <p class="small muted">3 of 128 invoices</p>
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
node site/stories/measure.mjs --only ui-tables
```
