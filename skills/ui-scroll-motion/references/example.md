# Worked example: ui-scroll-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-scroll-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-scroll-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-scroll-motion).

## The request

> add scroll animations to the landing page

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| raw-color | No raw color literals outside token files | index.html:9 `#e0e7ff` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > section.sec:nth-of-type(1): animation duration out of range (rise 1200ms) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: div.hero loops forever |
| ai-tells | 0 blocklist hits | /: violet-blue gradient at html > body > div.hero |

## What the skill changed

| What | Before | After |
|---|---|---|
| Hero | Gradient background drifting forever (8 s loop) | Still: the headline and one line of what it does |
| Sections | Rise 120 px over 1200 ms | Rise 16 px, tied to scroll position with animation-timeline: view() |
| Timing | On a timer: sections below the fold animate before anyone sees them | Runs as each section enters the viewport, finished by 40% of its entry |
| Reduced motion | Ignored | Only inside prefers-reduced-motion: no-preference |
| Old browsers | Same | Without scroll timelines the content simply shows |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,19 +1,23 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Northbill</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .hero { height: 260px; display: grid; place-items: center; background: linear-gradient(120deg, #e0e7ff, #fae8ff, #e0e7ff); background-size: 300% 300%; animation: drift 8s ease infinite; }
-  @keyframes drift { 50% { background-position: 100% 50%; } }
-  .sec { max-width: 640px; margin: 60px auto; padding: 0 16px; animation: rise 1200ms ease-out both; }
-  @keyframes rise { from { opacity: 0; transform: translateY(120px); } }
+  .hero { padding: 48px 16px; max-width: 640px; margin: 0 auto; }
+  .sec { max-width: 640px; margin: 48px auto; padding: 0 16px; display: grid; gap: 8px; }
+  @supports (animation-timeline: view()) {
+    @media (prefers-reduced-motion: no-preference) {
+      .sec { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; }
+      @keyframes reveal { from { opacity: 0; transform: translateY(16px); } }
+    }
+  }
 </style>
 </head>
 <body>
-  <div class="hero"><h1>Northbill</h1></div>
+  <div class="hero stack-s"><h1>Northbill</h1><p class="lede">Invoices with payment links, reminders and two-day payouts.</p></div>
   <section class="sec"><h2>Payment links</h2><p>Customers pay by card or bank transfer from the invoice email.</p></section><section class="sec"><h2>Reminders</h2><p>Polite reminders at 1, 7 and 14 days late.</p></section><section class="sec"><h2>Payouts</h2><p>Money lands in your bank two business days after payment.</p></section>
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
node site/stories/measure.mjs --only ui-scroll-motion
```
