# Worked example: ui-landing

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-landing/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-landing/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-landing).

## The request

> build the landing page for our invoicing app

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| overflow | No horizontal overflow at 320 px | /: page is 420px wide at 320px |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 26px × 39: html > body > section.hero:nth-of-type(1) > p (marginBottom); html > body > section.feats:nth-of-type(2) > div.feat:nth-of-type(1) (paddingTop); html > body > section.f… |
| raw-color | No raw color literals outside token files | index.html:9 `#ffffff` |
| ai-tells | 0 blocklist hits | /: violet-blue gradient at html > body > section.hero:nth-of-type(1) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Hero | Violet gradient band with gradient headline text | Plain background; the headline states the outcome: paid two days after you invoice |
| Proof | None | A real slice of the product: the invoice list with amounts and status |
| Features | Lightning Fast, Secure, Scalable with ⚡ 🔒 🚀 | Three specific capabilities with the numbers that matter: 1, 7 and 14 day reminders, two-day payouts |
| Calls to action | One pill, "Get Started Free →" | Primary "Send your first invoice" and secondary "See a sample invoice" |
| Columns | repeat(3, 1fr) at every width | Fluid grid: three across, one per row on phones |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,30 +1,35 @@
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
-  .hero { padding: 60px 20px; text-align: center; color: #ffffff; background: linear-gradient(135deg, #6366f1, #a855f7); }
-  .hero h1 { font-size: 44px; color: #ffffff; background: linear-gradient(90deg, #ffffff, #e9d5ff); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
-  .hero p { margin: 14px auto 26px; color: #e9d5ff; }
-  .cta { display: inline-block; padding: 14px 30px; border-radius: 999px; background: #ffffff; color: #6d28d9; font-weight: 600; text-decoration: none; }
-  .feats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; max-width: 960px; margin: 40px auto; padding: 0 20px; }
-  .feat { padding: 26px; text-align: center; border-radius: 18px; box-shadow: 0 10px 30px rgba(99, 102, 241, 0.2); }
-  .feat .e { font-size: 34px; }
+  .hero h1 { font-size: var(--fs-xl); max-width: 18ch; }
+  .shot { border: 1px solid var(--border); border-radius: var(--r-lg); background: var(--paper); padding: 16px; }
+  .shot .table td, .shot .table th { padding: 8px 12px; }
+  .feature h2 { font-size: var(--fs-b); }
 </style>
 </head>
 <body>
-  <section class="hero">
-    <h1>The Future of Billing is Here</h1>
-    <p>Revolutionize the way you get paid with AI-powered invoicing.</p>
-    <a class="cta" href="#start">Get Started Free →</a>
-  </section>
-  <section class="feats">
-    <div class="feat"><div class="e">⚡</div><h3>Lightning Fast</h3><p>Blazing fast invoices.</p></div>
-    <div class="feat"><div class="e">🔒</div><h3>Secure</h3><p>Bank-level security.</p></div>
-    <div class="feat"><div class="e">🚀</div><h3>Scalable</h3><p>Grows with you.</p></div>
-  </section>
+  <main class="page stack-l">
+    <section class="hero stack">
+      <p class="small muted">Invoicing for small teams</p>
+      <h1>Get paid two days after you invoice.</h1>
+      <p class="lede">Northbill sends the invoice with a card link, reminds the customer when it is late, and pays out to your bank in two business days.</p>
+      <div class="row"><a class="btn btn-primary" href="#start">Send your first invoice</a><a class="btn" href="#demo">See a sample invoice</a></div>
+      <p class="small muted">Free for your first 10 invoices. No card needed.</p>
+    </section>
+    <figure class="shot" aria-label="Invoice list in Northbill">
+      <div class="table-wrap" role="region" aria-label="Recent invoices" tabindex="0"><table class="table"><thead><tr><th>Invoice</th><th>Customer</th><th class="num">Amount</th><th>Status</th></tr></thead>
+      <tbody><tr><td>INV-1042</td><td>Acme Studio</td><td class="num">$1,240.00</td><td><span class="badge badge-pass">Paid</span></td></tr><tr><td>INV-1041</td><td>Field &amp; Co</td><td class="num">$860.00</td><td><span class="badge">Sent</span></td></tr></tbody></table></div>
+    </figure>
+    <section class="grid-3">
+      <div class="feature stack-s"><h2>Payment link on every invoice</h2><p class="muted">Customers pay by card or bank transfer from the email, without an account.</p></div>
+      <div class="feature stack-s"><h2>Reminders that stop when paid</h2><p class="muted">Three polite reminders at 1, 7 and 14 days late, then they stop on their own.</p></div>
+      <div class="feature stack-s"><h2>Payouts in two business days</h2><p class="muted">Card payments land in your bank account two business days after the customer pays.</p></div>
+    </section>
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
node site/stories/measure.mjs --only ui-landing
```
