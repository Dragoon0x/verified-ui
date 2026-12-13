# Worked example: ui-text-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-text-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-text-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-text-motion).

## The request

> animate the hero headline

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| raw-color | No raw color literals outside token files | index.html:10 `#6366f1` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.h > p.type: layout property animated (typing: width) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: h1 loops forever |
| ai-tells | 0 blocklist hits | /: gradient text at html > body > div.h > h1 |

## What the skill changed

| What | Before | After |
|---|---|---|
| Headline | Gradient text sliding forever (3 s loop) | Solid text that rises 8 px and fades in once, 240 ms |
| Subline | Typed out over 3 s with steps(26) on width, blinking caret forever | Follows the headline 60 ms later, same 240 ms rise |
| Reading | The sentence is incomplete for 3 s | Readable at once |
| Reduced motion | All three animations still run | Durations drop to 1 ms |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,20 +1,18 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Northbill</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .h { max-width: 720px; margin: 0 auto; padding: 48px 16px; }
-  .h h1 { font-size: 40px; background: linear-gradient(90deg, #6366f1, #ec4899, #6366f1); background-size: 200%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: shine 3s linear infinite; }
-  @keyframes shine { to { background-position: 200% 0; } }
-  .type { display: inline-block; overflow: hidden; white-space: nowrap; border-right: 2px solid #111111; width: 26ch; animation: typing 3s steps(26), caret 700ms step-end infinite; }
-  @keyframes typing { from { width: 0; } }
-  @keyframes caret { 50% { border-color: transparent; } }
+  .hero { max-width: 720px; margin: 0 auto; padding: 48px 16px; display: grid; gap: 16px; }
+  .hero h1 { font-size: var(--fs-xl); animation: rise 240ms var(--out) backwards; }
+  .hero p { animation: rise 240ms var(--out) 60ms backwards; }
+  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
 </style>
 </head>
 <body>
-  <div class="h"><h1>Get paid faster</h1><p class="type">Invoices that pay themselves.</p></div>
+  <section class="hero"><h1>Get paid two days after you invoice</h1><p class="lede">Payment links, reminders and payouts, in one invoice.</p></section>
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
node site/stories/measure.mjs --only ui-text-motion
```
