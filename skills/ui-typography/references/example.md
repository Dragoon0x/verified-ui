# Worked example: ui-typography

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-typography/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-typography/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-typography).

## The request

> fix the typography on the release notes

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| type-families | ≤ 2 text families, ≤ 1 code family | text: system-ui, georgia, courier new |
| line-height | Body line height 1.4 to 1.6 | /: html > body > article.a > p.body:nth-of-type(1) is 1.25 |
| line-length | Body line length 45 to 75 characters at 1440 px (±5 tolerance) | /: html > body > article.a > p.body:nth-of-type(1) runs ~98 characters per line |

## What the skill changed

| What | Before | After |
|---|---|---|
| Families | Georgia headline, system body, Courier New date | One family; weight and size carry the hierarchy |
| Sizes | 11, 13, 15, 17, 19 and 40 px | 14, 16, 20 and 32 px from the scale |
| Body line height | 1.25 | 1.5 |
| Line length | No limit: lines run the full 1100 px container | max-width: 65ch |
| Eyebrow | 11 px, uppercase, 0.2em tracking | Merged into one 14 px muted meta line |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,29 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoice changes</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .a { max-width: 1100px; margin: 0 auto; padding: 24px 16px; }
-  .a .eyebrow { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; }
-  .a h1 { font-family: Georgia, serif; font-size: 40px; line-height: 1.1; margin: 8px 0; }
-  .a .sub { font-size: 19px; line-height: 1.3; }
-  .a p.body { font-size: 15px; line-height: 1.25; margin-top: 16px; max-width: none; }
-  .a .note { font-size: 13px; margin-top: 16px; }
-  .a .meta { font-family: "Courier New", monospace; font-size: 17px; margin-top: 16px; }
+  .article { max-width: 65ch; }
+  .article h1 { font-size: var(--fs-xl); }
+  .article .lede { font-size: var(--fs-l); }
 </style>
 </head>
 <body>
-  <article class="a">
-    <div class="eyebrow">Product update</div>
-    <h1>Clearer invoices</h1>
-    <div class="sub">Everything a customer needs to pay, on one page.</div>
-    <p class="body">Every invoice now includes the payment link, the due date and the late fee policy in one place, so customers know what to pay and when without opening a second email or calling your support team.</p>
-    <p class="body">Late fees are optional. When turned on, they are added on the first day after the due date and shown on the next reminder email, with the original amount and the fee listed on separate lines.</p>
-    <div class="note">Available on every plan.</div>
-    <div class="meta">Published 12 March</div>
-  </article>
+  <main class="page">
+    <article class="article stack">
+      <p class="small muted">Product update · 12 March</p>
+      <h1>Clearer invoices</h1>
+      <p class="lede">Everything a customer needs to pay, on one page.</p>
+      <p>Every invoice now includes the payment link, the due date and the late fee policy in one place, so customers know what to pay and when without opening a second email or calling your support team.</p>
+      <p>Late fees are optional. When turned on, they are added on the first day after the due date and shown on the next reminder email, with the original amount and the fee listed on separate lines.</p>
+      <p class="small muted">Available on every plan.</p>
+    </article>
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
node site/stories/measure.mjs --only ui-typography
```
