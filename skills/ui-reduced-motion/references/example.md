# Worked example: ui-reduced-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-reduced-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-reduced-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-reduced-motion).

## The request

> respect reduced motion on the landing page

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 375px × 1: html > body > div.tick:nth-of-type(1) > span (paddingLeft) |
| raw-color | No raw color literals outside token files | index.html:9 `#eeeeee` |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: span loops forever |
| ai-tells | 0 blocklist hits | /: emoji used as icon at body > div.hero:nth-of-type(2) > h1 > span.float "💸" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Ticker | Scrolls forever for everyone, 12 s loop | Moves only under prefers-reduced-motion: no-preference; otherwise a still row |
| Pausing | Impossible | Pauses on hover and keyboard focus |
| Speed | A full pass every 12 s | 40 s: slow enough to read |
| Floating emoji | 💸 bobbing 12 px forever | Removed |
| Semantics | A span of text | A labelled list of recent payments |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,21 +1,23 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Northbill</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .tick { overflow: hidden; white-space: nowrap; padding: 12px 0; border-bottom: 1px solid #eeeeee; }
-  .tick span { display: inline-block; padding-left: 100%; animation: marquee 12s linear infinite; }
-  @keyframes marquee { to { transform: translateX(-100%); } }
+  .ticker { overflow: hidden; border-bottom: 1px solid var(--border); }
+  .ticker ul { display: flex; gap: 32px; width: max-content; margin: 0; padding: 12px 16px; list-style: none; font-size: var(--fs-m); }
+  @media (prefers-reduced-motion: no-preference) {
+    .ticker ul { animation: slide 40s linear infinite; }
+    .ticker:hover ul, .ticker:focus-within ul { animation-play-state: paused; }
+  }
+  @keyframes slide { to { transform: translateX(-50%); } }
   .hero { max-width: 640px; margin: 0 auto; padding: 48px 16px; }
-  .float { display: inline-block; animation: float 3s ease-in-out infinite; }
-  @keyframes float { 50% { transform: translateY(-12px); } }
 </style>
 </head>
 <body>
-  <div class="tick"><span>Acme Studio paid $1,240 · Field &amp; Co paid $860 · Oak Dental paid $12,500 · Lumen Labs paid $420</span></div>
-  <div class="hero"><h1>Get paid two days after you invoice <span class="float">💸</span></h1></div>
+  <section class="ticker" aria-label="Recent payments"><ul><li>Acme Studio paid $1,240</li><li>Field &amp; Co paid $860</li><li>Oak Dental paid $12,500</li><li>Lumen Labs paid $420</li></ul></section>
+  <div class="hero"><h1>Get paid two days after you invoice</h1></div>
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
node site/stories/measure.mjs --only ui-reduced-motion
```
