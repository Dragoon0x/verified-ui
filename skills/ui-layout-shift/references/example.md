# Worked example: ui-layout-shift

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout-shift/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout-shift/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-layout-shift).

## The request

> the payouts page jumps while it loads

## What the engine caught on the before page (16/17)

| Check | Rule | First finding |
|---|---|---|
| cls | Cumulative layout shift < 0.1, also on slow-4g with 4× CPU | / @375px: 0.174 · unsized media #hero (0.162), moved body > main.page.stack > article.stack (0.012) |

Layout shift on slow 4G with 4× CPU at 375 px: **0.2883** · media-unsized #hero (0.1624), inserted-above body > main.page.stack > div.promo (0.114), style-change #hero (src) (0.0119).

## What the skill changed

| What | Before | After |
|---|---|---|
| Hero image | No width or height: zero height until its first bytes arrive from the CMS | width="640" height="400" with height: auto, so the box is reserved from the first frame |
| Promo banner | Prepended to the page 1.5 s after load | Placed into a slot with min-height: 96px that exists from first paint |
| Tested on | A fast laptop, where nothing moved | Slow 4G with a 4× slower CPU at 375 px, before and after |
| Proof | None | Two recordings under the same conditions and a compare report |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,16 +1,17 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Faster payouts</title>
 <link rel="stylesheet" href="../story.css">
-<style>.promo { padding: 24px 16px; border-radius: var(--r-md); background: var(--warn-tint); } .hero { width: 100%; height: auto; border-radius: var(--r-lg); }</style>
+<style>.promo { padding: 24px 16px; border-radius: var(--r-md); background: var(--warn-tint); } .promo-slot { min-height: 96px; } .hero { width: 100%; height: auto; border-radius: var(--r-lg); }</style>
 </head>
 <body>
   <main class="page stack" style="max-width: 640px">
+    <div class="promo-slot" id="promo-slot"></div>
     <h1>Payouts now arrive in two days</h1>
-    <img class="hero" id="hero" alt="Payout timeline on the dashboard">
+    <img class="hero" id="hero" alt="Payout timeline on the dashboard" width="640" height="400">
     <article class="stack">
       <p>Card payments now settle in two business days instead of five. Bank transfers settle when the funds arrive, usually the next business day.</p>
       <p>Every plan includes unlimited invoices, three team seats and exports to CSV and PDF. Nothing changes for existing customers.</p>
@@ -25,7 +26,7 @@
       const d = document.createElement('div');
       d.className = 'promo';
       d.innerHTML = '<strong>Holiday pricing</strong><br>Annual plans are 20% off until Friday.';
-      document.querySelector('main').prepend(d);
+      document.getElementById('promo-slot').append(d);
     }, 1500);
   </script>
 </body>
```

## Result

Automated checks: **16/17 → 17/17**.

Layout shift: **0.2883 → 0** under the same throttling. Recordings with the shifted boxes drawn: [before.mp4](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout-shift/before.mp4) · [after.mp4](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-layout-shift/after.mp4).

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-layout-shift
```
