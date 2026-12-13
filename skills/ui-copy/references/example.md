# Worked example: ui-copy

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-copy/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-copy/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-copy).

## The request

> write the hero for the landing page

## What the engine caught on the before page (16/17)

| Check | Rule | First finding |
|---|---|---|
| ai-tells | 0 blocklist hits | /: filler copy at html > body > section.hero > h1 "Supercharge your billing with our all-in-one platform" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Headline | Supercharge your billing with our all-in-one platform | Send an invoice in a minute. Get paid in two days. |
| Subline | cutting-edge, robust, seamlessly, unlock the power, effortless | What it does, in order: invoice, payment link, reminders, payout in two business days |
| Button | Get started | Send your first invoice |
| Fine print | Lorem ipsum dolor sit amet | Free for your first 10 invoices. No card needed. |
| Layout | Centered, the subline runs three centered lines | Left-aligned: one edge for the eye to return to |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,22 +1,21 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Northbill</title>
+<title>Northbill: invoices that get paid</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .hero { max-width: 720px; margin: 0 auto; padding: 48px 16px; text-align: center; }
-  .hero h1 { font-size: 32px; }
-  .hero p { margin: 16px auto 24px; }
+  .hero { max-width: 720px; margin: 0 auto; padding: 48px 16px; }
+  .hero h1 { font-size: var(--fs-xl); max-width: 20ch; }
 </style>
 </head>
 <body>
-  <section class="hero">
-    <h1>Supercharge your billing with our all-in-one platform</h1>
-    <p>Our cutting-edge, robust solution empowers teams to seamlessly streamline invoicing and unlock the power of effortless payments.</p>
-    <a class="btn btn-primary" href="#start">Get started</a>
-    <p class="small muted">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
+  <section class="hero stack">
+    <h1>Send an invoice in a minute. Get paid in two days.</h1>
+    <p class="lede">Northbill turns a customer and an amount into an invoice with a card payment link, sends reminders when it is late, and pays out to your bank two business days later.</p>
+    <p><a class="btn btn-primary" href="#start">Send your first invoice</a></p>
+    <p class="small muted">Free for your first 10 invoices. No card needed.</p>
   </section>
 </body>
 </html>
```

## Result

Automated checks: **16/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-copy
```
