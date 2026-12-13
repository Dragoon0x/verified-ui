# Worked example: ui-micro

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-micro/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-micro/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-micro).

## The request

> add hover and press feedback to the buttons

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 12: body > div.p > p:nth-of-type(2) > button.b:nth-of-type(1) (paddingTop); body > div.p > p:nth-of-type(2) > button.b:nth-of-type(1) (paddingBottom); body > div.p > p:nth-… |
| raw-color | No raw color literals outside token files | index.html:10 `#ffffff` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: body > div.p > p:nth-of-type(2) > button.b:nth-of-type(1): transition: all (animates layout by accident) (all) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Hover | scale(1.1) and wider padding over 500 ms: the button grows and pushes its neighbor | Background shifts one step over 120 ms; size never changes |
| Press | No feedback | scale(0.98) while pressed, 120 ms |
| Secondary hover | letter-spacing: 1px, so the label reflows | Same background step as the primary |
| Transition list | all | background-color and transform only |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,19 +1,15 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoice</title>
 <link rel="stylesheet" href="../story.css">
-<style>
-  .p { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .b { padding: 10px 16px; border: 0; border-radius: 8px; color: #ffffff; background: #4f46e5; transition: all 500ms ease; }
-  .b:hover { transform: scale(1.1); padding: 12px 22px; box-shadow: 0 8px 24px rgba(79, 70, 229, 0.5); }
-  .g { padding: 10px 16px; border: 1px solid #dddddd; border-radius: 8px; background: #ffffff; transition: all 500ms ease; }
-  .g:hover { letter-spacing: 1px; }
-</style>
 </head>
 <body>
-  <div class="p"><h1>INV-1042</h1><p>Acme Studio · $1,240.00</p><p style="margin-top:16px"><button class="b" type="button">Send invoice</button> <button class="g" type="button">Download PDF</button></p></div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="stack-s"><h1>INV-1042</h1><p>Acme Studio · $1,240.00</p></div>
+    <div class="row"><button class="btn btn-primary" type="button">Send invoice</button><button class="btn" type="button">Download PDF</button></div>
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
node site/stories/measure.mjs --only ui-micro
```
