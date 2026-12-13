# Worked example: ui-expo-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-expo-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-expo-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-expo-motion).

## The request

> add press feedback to the payments list in our Expo app

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 18: html > body > div.ph > div.it:nth-of-type(1) (marginTop); html > body > div.ph > div.it:nth-of-type(1) (marginBottom); html > body > div.ph > div.it:nth-of-type(2) (marg… |
| raw-color | No raw color literals outside token files | index.html:10 `#f4f4f5` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.ph > div.it:nth-of-type(1): duration out of range (opacity 600ms) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Press | Opacity drops to 0.2 over 600 ms: the row vanishes and comes back slowly | Scale to 0.97 and one surface step, 120 ms |
| Rows | Divs about 36 px tall | Pressable buttons, 56 px tall, the whole row is the target |
| Amounts | Proportional figures | Tabular figures |
| In the app | TouchableOpacity defaults | Pressable plus a Reanimated spring and a light haptic |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,17 +1,24 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Expo screen, web preview</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .ph { max-width: 390px; margin: 0 auto; padding: 16px; }
-  .it { display: flex; justify-content: space-between; padding: 8px 12px; margin: 6px 0; border-radius: 10px; background: #f4f4f5; font-size: 14px; transition: opacity 600ms; }
-  .it:active { opacity: 0.2; }
+  .row-p { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 56px; padding: 0 16px; border: 0; border-radius: var(--r-md); background: var(--surface); text-align: left; cursor: pointer; transition: transform var(--fast) var(--out), background-color var(--fast) var(--out); }
+  .row-p:active { transform: scale(0.97); background: var(--surface-2); }
 </style>
 </head>
 <body>
-  <div class="ph"><h1>Payments</h1><div class="it" onclick="">Acme Studio<span>$1,240.00</span></div><div class="it" onclick="">Field &amp; Co<span>$860.50</span></div><div class="it" onclick="">Oak Dental<span>$12,500.00</span></div></div>
+  <main class="page stack" style="max-width: 390px">
+    <h1>Payments</h1>
+    <p class="small muted">Web preview of the Expo screen. In the app: Pressable with a Reanimated scale of 0.97 on a stiff spring and a light haptic.</p>
+    <ul class="stack-s" style="list-style:none;padding:0">
+      <li><button class="row-p" type="button"><span>Acme Studio</span><span class="num">$1,240.00</span></button></li>
+      <li><button class="row-p" type="button"><span>Field &amp; Co</span><span class="num">$860.50</span></button></li>
+      <li><button class="row-p" type="button"><span>Oak Dental</span><span class="num">$12,500.00</span></button></li>
+    </ul>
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
node site/stories/measure.mjs --only ui-expo-motion
```
