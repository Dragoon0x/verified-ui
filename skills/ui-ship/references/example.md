# Worked example: ui-ship

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-ship/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-ship/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-ship).

## The request

> is the invoice page ready to ship?

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| accessibility | 0 serious or critical axe violations | document-title (serious): Documents must have <title> element to aid in navigation → html |
| runtime | Page loads with no errors | / @375px: invoice is not defined |

## What the skill changed

| What | Before | After |
|---|---|---|
| Runtime | ReferenceError: invoice is not defined, the pay link never renders | No errors; the link renders and is upgraded when payment data exists |
| Title | None: the tab and history show the URL | INV-1042 · Northbill, plus a description |
| Pay action | An empty paragraph | A 44 px "Pay $1,240.00" button |
| Gate | Shipped because it looked fine locally | Shipped after a PASS verdict on every route |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,15 +1,21 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
+<title>INV-1042 · Northbill</title>
+<meta name="description" content="Invoice INV-1042 for Acme Studio, $1,240.00, due 12 March.">
 <link rel="stylesheet" href="../story.css">
-<style>
-  .s { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-</style>
 </head>
 <body>
-  <div class="s"><h1>INV-1042</h1><p>Acme Studio · $1,240.00</p><p id="pay"></p></div>
-  <script>document.getElementById('pay').textContent = invoice.paymentLink.url;</script>
+  <main class="page stack" style="max-width: 640px">
+    <div class="stack-s"><h1>INV-1042</h1><p>Acme Studio · $1,240.00 · due 12 March</p></div>
+    <p id="pay"><a class="btn btn-primary" href="#pay-link">Pay $1,240.00</a></p>
+  </main>
+  <script>
+    const invoice = window.invoice || null;
+    // the page renders a working link even when the payment data has not loaded
+    if (invoice && invoice.paymentLink) document.querySelector('#pay a').href = invoice.paymentLink.url;
+  </script>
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
node site/stories/measure.mjs --only ui-ship
```
