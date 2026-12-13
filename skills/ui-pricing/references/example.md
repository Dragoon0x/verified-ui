# Worked example: ui-pricing

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-pricing/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-pricing/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-pricing).

## The request

> build the pricing page

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .p:nth-child(1) > .per |
| overflow | No horizontal overflow at 320 px | /: page is 600px wide at 320px |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 11px × 36: div.pr > div.cards > div.p:nth-of-type(1) > button (paddingTop); div.pr > div.cards > div.p:nth-of-type(1) > button (paddingRight); div.pr > div.cards > div.p:nth-of-ty… |
| raw-color | No raw color literals outside token files | index.html:11 `#e5e7eb` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at div.pr > div.cards > div.p:nth-of-type(1) > h3 "🌱 Starter" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Recommended plan | Three identical cards | Growth has a 2 px accent border, a "Most chosen" badge and the only filled button |
| Prices | $9.99, $29.99, $99.99 at 38 px, 800 weight | $9, $29, $99 at 32 px in tabular figures, "per month" beside them |
| Features | Basic features, Advanced features, Everything | Limits people compare: 30 invoices, unlimited, 3 and 10 seats |
| Buttons | Choose, three times, on a violet to pink gradient | Start with Starter, Start with Growth, Talk to sales |
| Layout | Flex row that squeezes three cards on a phone | Fluid grid: one card per row on phones |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,28 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Pricing</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .pr { max-width: 960px; margin: 0 auto; padding: 40px 16px; text-align: center; }
-  .cards { display: flex; gap: 18px; margin-top: 28px; }
-  .p { flex: 1; padding: 26px; border-radius: 16px; border: 1px solid #e5e7eb; }
-  .p .price { font-size: 38px; font-weight: 800; }
-  .p .per { color: #9ca3af; font-size: 14px; }
-  .p ul { text-align: left; margin: 18px 0; color: #6b7280; }
-  .p button { width: 100%; padding: 11px; border: 0; border-radius: 10px; color: #ffffff; background: linear-gradient(90deg, #8b5cf6, #ec4899); }
+  .plan { display: grid; gap: 16px; align-content: start; }
+  .plan.rec { border: 2px solid var(--accent); }
+  .price { display: flex; align-items: baseline; gap: 4px; }
+  .price strong { font-size: var(--fs-xl); font-variant-numeric: tabular-nums; }
+  .plan ul { display: grid; gap: 8px; padding-left: 20px; }
 </style>
 </head>
 <body>
-  <div class="pr">
-    <h1>Simple, transparent pricing 💸</h1>
-    <div class="cards">
-      <div class="p"><h3>🌱 Starter</h3><div class="price">$9.99</div><div class="per">/month</div><ul><li>Basic features</li><li>Email support</li></ul><button type="button">Choose</button></div>
-      <div class="p"><h3>🚀 Pro</h3><div class="price">$29.99</div><div class="per">/month</div><ul><li>All Starter features</li><li>Advanced features</li></ul><button type="button">Choose</button></div>
-      <div class="p"><h3>🏢 Enterprise</h3><div class="price">$99.99</div><div class="per">/month</div><ul><li>Everything</li><li>Priority support</li></ul><button type="button">Choose</button></div>
+  <main class="page stack-l">
+    <div class="stack-s"><h1>Pay for the invoices you send</h1><p class="lede">Every plan has payment links, reminders and two-day payouts. Change or cancel any time.</p></div>
+    <div class="grid-3">
+      <section class="card plan" aria-labelledby="p1"><div class="stack-s"><h2 id="p1">Starter</h2><p class="small muted">For freelancers sending a few invoices a month.</p></div><p class="price"><strong>$9</strong><span class="muted">per month</span></p><ul class="small"><li>30 invoices a month</li><li>Card and bank payments</li><li>Email support</li></ul><a class="btn btn-block" href="#starter">Start with Starter</a></section>
+      <section class="card plan rec" aria-labelledby="p2"><div class="stack-s"><div class="row"><h2 id="p2">Growth</h2><span class="badge">Most chosen</span></div><p class="small muted">For small teams billing every week.</p></div><p class="price"><strong>$29</strong><span class="muted">per month</span></p><ul class="small"><li>Unlimited invoices</li><li>Automatic reminders</li><li>3 team seats</li></ul><a class="btn btn-primary btn-block" href="#growth">Start with Growth</a></section>
+      <section class="card plan" aria-labelledby="p3"><div class="stack-s"><h2 id="p3">Scale</h2><p class="small muted">For finance teams with approvals.</p></div><p class="price"><strong>$99</strong><span class="muted">per month</span></p><ul class="small"><li>Everything in Growth</li><li>Approval rules</li><li>10 team seats</li></ul><a class="btn btn-block" href="#scale">Talk to sales</a></section>
     </div>
-  </div>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **12/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-pricing
```
